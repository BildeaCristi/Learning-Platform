export interface ValueDetail {
  title: string;
  description: string;
  icon: string;
}

export function getValueDetails(value: string): ValueDetail {
  const valueDetails: Record<string, ValueDetail> = {
    innovation: {
      title: 'Innovation at EduVenture',
      description: 'We invest in cutting-edge learning technologies, adaptive learning systems, and AI-powered personalization to create unique educational experiences that evolve with the needs of our learners.',
      icon: 'i-heroicons-light-bulb'
    },
    inclusivity: {
      title: 'Inclusivity in Action',
      description: 'Our platform supports multiple languages, offers scholarships for underrepresented groups, and ensures all content is accessible to users with disabilities through comprehensive accessibility features.',
      icon: 'i-heroicons-user-group'
    },
    excellence: {
      title: 'Our Standard of Excellence',
      description: 'Every course undergoes a rigorous quality assurance process. We partner with industry experts and academic institutions to ensure our content meets the highest educational standards.',
      icon: 'i-heroicons-star'
    }
  };
  
  return valueDetails[value] || {
    title: 'Value',
    description: 'Details not available.',
    icon: 'i-heroicons-question-mark-circle'
  };
} 
