import { Controller, Post, Get, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../common/utils/constants';
import { ChatbotService } from './chatbot.service';

@ApiTags('chatbot')
@Controller('chatbot')
export class ChatbotController {
  constructor(private readonly chatbotService: ChatbotService) {}

  @Post('message')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Send a message to the AI chatbot' })
  @ApiResponse({ status: 200, description: 'AI response received successfully' })
  async sendMessage(
    @Body() body: { message: string; conversationHistory?: any[] },
    @Request() req: any
  ) {
    const { message, conversationHistory = [] } = body;
    const userId = req.user.id || req.user._id;

    return await this.chatbotService.sendMessage(
      message,
      conversationHistory,
      userId
    );
  }

  @Get('suggestions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.STUDENT)
  @ApiOperation({ summary: 'Get conversation starter suggestions' })
  @ApiResponse({ status: 200, description: 'Suggestions retrieved successfully' })
  async getSuggestions() {
    const suggestions = await this.chatbotService.getConversationSuggestions();
    return { suggestions };
  }
} 
