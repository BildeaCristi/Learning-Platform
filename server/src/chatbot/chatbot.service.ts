import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import OpenAI from 'openai';
import { Course } from '../courses/schemas/course.schema';
import { Enrollment } from '../enrollments/schemas/enrollment.schema';
import { User } from '../users/schemas/user.schema';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}

export interface ChatResponse {
  message: string;
  timestamp: Date;
  conversationId?: string;
}

@Injectable()
export class ChatbotService {
  private readonly logger = new Logger(ChatbotService.name);
  private openai: OpenAI | null;

  constructor(
    private configService: ConfigService,
    @InjectModel(Course.name) private courseModel: Model<Course>,
    @InjectModel(Enrollment.name) private enrollmentModel: Model<Enrollment>,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {
    const apiKey = this.configService.get<string>('OPENAI_KEY');
    
    if (!apiKey) {
      this.logger.warn('OpenAI API key not found. Chatbot will use enhanced fallback responses.');
      this.openai = null;
    } else {
      this.openai = new OpenAI({
        apiKey: apiKey,
      });
    }
  }

  async sendMessage(
    message: string,
    conversationHistory: ChatMessage[] = [],
    userId?: string
  ): Promise<ChatResponse> {
    try {
      this.logger.log(`Processing message from user: ${userId}`);
      
      const userContext = await this.getUserContext(userId);
      this.logger.log(`User context retrieved:`, userContext ? 'Found user data' : 'No user data');
      
      if (!this.openai) {
        this.logger.log('Using enhanced fallback response');
        return this.getEnhancedFallbackResponse(message, userContext);
      }

      const systemPrompt = await this.buildSystemPrompt(userContext);

      const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory.map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content
        })),
        { role: 'user', content: message }
      ];

      const completion = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: messages,
        max_tokens: 300,
        temperature: 0.7,
        presence_penalty: 0.1,
        frequency_penalty: 0.1,
      });

      const responseMessage = completion.choices[0]?.message?.content || 'I apologize, but I couldn\'t generate a response. Please try again.';

      return {
        message: responseMessage,
        timestamp: new Date(),
        conversationId: userId ? `conv_${userId}_${Date.now()}` : undefined
      };

    } catch (error) {
      this.logger.error('Error calling OpenAI API:', error);
      const userContext = await this.getUserContext(userId);
      return this.getEnhancedFallbackResponse(message, userContext);
    }
  }

  private async getUserContext(userId?: string) {
    if (!userId) {
      this.logger.log('No userId provided');
      return null;
    }

    try {
      this.logger.log(`Fetching user context for userId: ${userId}`);
      
      if (!Types.ObjectId.isValid(userId)) {
        this.logger.log(`Invalid ObjectId: ${userId}`);
        return null;
      }
      
      const user = await this.userModel.findById(userId).lean();
      if (!user) {
        this.logger.log(`User not found for ID: ${userId}`);
        return null;
      }
      
      this.logger.log(`User found: ${user.name} (${user.email})`);

      const enrollments = await this.enrollmentModel
        .find({ studentId: new Types.ObjectId(userId) })
        .populate({
          path: 'courseId',
          select: '_id title description domain startDate endDate sessions cost priceUnit image availableSlots language professorId modules isActive'
        })
        .sort({ enrollmentDate: -1 })
        .lean();
        
      this.logger.log(`Found ${enrollments.length} enrollments for user`);

      const enrolledCourses = enrollments.map(enrollment => ({
        course: enrollment.courseId,
        progress: enrollment.progress,
        enrollmentDate: enrollment.enrollmentDate,
        status: enrollment.status
      }));

      const context = {
        user,
        enrollments: enrolledCourses,
        totalEnrollments: enrollments.length,
        completedCourses: enrollments.filter(e => e.progress >= 100).length
      };
      
      this.logger.log(`User context created with ${context.totalEnrollments} enrollments`);
      return context;
    } catch (error) {
      this.logger.error('Error fetching user context:', error);
      return null;
    }
  }

  private async buildSystemPrompt(userContext: any): Promise<string> {
    const availableCourses = await this.getAvailableCourses();
    
    let prompt = `You are an AI assistant for "EduVenture", an educational platform. You have access to real-time platform data and can provide specific, personalized help.

PLATFORM FEATURES:
- Course browsing and enrollment
- Progress tracking and certificates
- Interactive learning sessions
- Professor-student communication
- Multi-language support (Romanian/English)
- Payment processing for courses

AVAILABLE COURSES:
${availableCourses.map(course => 
  `- ${course.title} (${course.domain}) - ${course.cost}€ - ${course.language}`
).join('\n')}`;

    if (userContext) {
      prompt += `\n\nUSER CONTEXT:
- Name: ${userContext.user.name}
- Email: ${userContext.user.email}
- Preferred Language: ${userContext.user.preferredLanguage}
- Total Enrollments: ${userContext.totalEnrollments}
- Completed Courses: ${userContext.completedCourses}`;

      if (userContext.enrollments.length > 0) {
        prompt += `\n\nCURRENT ENROLLMENTS:`;
        userContext.enrollments.forEach(enrollment => {
          const course = enrollment.course;
          prompt += `\n- ${course.title}: ${enrollment.progress}% complete (Status: ${enrollment.status})`;
        });
      }
    }

    prompt += `\n\nINSTRUCTIONS:
- Provide specific, actionable advice based on the user's current situation
- Reference actual courses and enrollment data when relevant
- Help with platform navigation and features
- Suggest relevant courses based on user's interests and progress
- Be encouraging about learning progress
- Provide step-by-step guidance for platform tasks
- If asked about specific courses, provide detailed information including price and language
- Help troubleshoot common platform issues`;

    return prompt;
  }

  private async getAvailableCourses() {
    try {
      return await this.courseModel
        .find({ isActive: true })
        .select('title domain cost language description')
        .limit(20)
        .lean();
    } catch (error) {
      this.logger.error('Error fetching courses:', error);
      return [];
    }
  }

  private async getEnhancedFallbackResponse(message: string, userContext: any): Promise<ChatResponse> {
    const lowerMessage = message.toLowerCase();
    let response = '';
    
    this.logger.log(`Processing fallback response for message: "${message}"`);
    this.logger.log(`User context available:`, userContext ? `Yes (${userContext.totalEnrollments} enrollments)` : 'No');

    if (lowerMessage.includes('course') || lowerMessage.includes('enroll')) {
      if (lowerMessage.includes('my courses') || lowerMessage.includes('current courses')) {
        this.logger.log(`Processing "my courses" query. Enrollments: ${userContext?.enrollments?.length || 0}`);
        if (userContext?.enrollments?.length > 0) {
          response = `You are currently enrolled in ${userContext.enrollments.length} course(s):\n\n`;
          userContext.enrollments.forEach(enrollment => {
            const course = enrollment.course;
            response += `• ${course.title} - ${enrollment.progress}% complete\n`;
          });
          response += '\nYou can view detailed progress on your student dashboard.';
        } else {
          response = 'You are not currently enrolled in any courses. Browse our available courses to start your learning journey!';
        }
      } else if (lowerMessage.includes('recommend') || lowerMessage.includes('suggest')) {
        const courses = await this.getAvailableCourses();
        const recommendedCourses = courses.slice(0, 3);
        response = 'Based on our popular courses, I recommend:\n\n';
        recommendedCourses.forEach(course => {
          response += `• ${course.title} (${course.domain}) - ${course.cost}€\n  Language: ${course.language}\n\n`;
        });
        response += 'Visit the courses page to learn more and enroll!';
      } else {
        response = 'I can help you with course enrollment! You can browse available courses, check requirements, and enroll directly. Would you like me to recommend some courses based on your interests?';
      }
    }
    
    else if (lowerMessage.includes('progress') || lowerMessage.includes('complete')) {
      this.logger.log(`Processing "progress" query. Enrollments: ${userContext?.enrollments?.length || 0}`);
      if (userContext?.enrollments?.length > 0) {
        const totalProgress = userContext.enrollments.reduce((sum, e) => sum + e.progress, 0) / userContext.enrollments.length;
        response = `Your overall learning progress is ${Math.round(totalProgress)}%. `;
        
        const inProgress = userContext.enrollments.filter(e => e.progress > 0 && e.progress < 100);
        const completed = userContext.enrollments.filter(e => e.progress >= 100);
        
        if (completed.length > 0) {
          response += `You've completed ${completed.length} course(s). Great job! `;
        }
        
        if (inProgress.length > 0) {
          response += `You have ${inProgress.length} course(s) in progress. Keep up the great work!`;
        }
      } else {
        response = 'You haven\'t started any courses yet. Enroll in a course to begin tracking your progress!';
      }
    }
    
    else if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('payment')) {
      response = 'Course prices vary by content and difficulty. Most courses range from 29€ to 199€. We accept major credit cards and PayPal. You can see the exact price on each course page before enrolling.';
    }
    
    else if (lowerMessage.includes('how to') || lowerMessage.includes('navigate')) {
      response = 'I can guide you through the platform! Here are the main sections:\n\n• Dashboard - View your enrolled courses and progress\n• Courses - Browse and enroll in new courses\n• Profile - Manage your account settings\n• Sessions - View upcoming live sessions\n\nWhat specific task would you like help with?';
    }
    
    else if (lowerMessage.includes('language') || lowerMessage.includes('română') || lowerMessage.includes('english')) {
      const userLang = userContext?.user?.preferredLanguage || 'en';
      response = `Your current language preference is ${userLang === 'ro' ? 'Romanian' : 'English'}. You can change this in your profile settings. We offer courses in both Romanian and English.`;
    }
    
    else if (lowerMessage.includes('certificate') || lowerMessage.includes('diploma')) {
      response = 'Yes! You receive a certificate of completion for each course you finish with 100% progress. Certificates are automatically generated and can be downloaded from your dashboard.';
    }
    
    else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('salut')) {
      const userName = userContext?.user?.name || 'there';
      response = `Hello ${userName}! Welcome to EduVenture. I'm your AI learning assistant. I can help you with course recommendations, track your progress, answer questions about the platform, and guide you through any learning challenges. What would you like to know?`;
    }
    
    else {
      response = 'I\'m here to help you with your learning journey on EduVenture! I can assist with course recommendations, enrollment questions, progress tracking, platform navigation, and more. What specific topic would you like help with?';
    }

    return {
      message: response,
      timestamp: new Date()
    };
  }

  async getConversationSuggestions(): Promise<string[]> {
    return [
      'What courses am I currently enrolled in?',
      'Can you recommend some courses for me?',
      'How is my learning progress?',
      'How do I enroll in a new course?',
      'What certificates can I earn?',
      'How do I change my language preference?',
      'When are my upcoming sessions?',
      'How do I contact my professor?'
    ];
  }
} 
