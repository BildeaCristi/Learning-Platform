<template>
  <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
    <h2 class="text-xl font-semibold mb-6">Frequently Asked Questions</h2>
    <UAccordion :items="faqs" />
  </div>
</template>

<script setup>
const faqs = [
  {
    label: 'How do I enroll in a course?',
    content: 'To enroll in a course, you need to create an account on the platform, navigate to the desired course page, and click the enrollment button. After completing the necessary information and making the payment, you will receive full access to the course materials.',
    icon: 'i-heroicons-academic-cap'
  },
  {
    label: 'What payment methods are accepted?',
    content: 'We accept payments via credit card (Visa, Mastercard), bank transfer, and PayPal. All transactions are secured through modern encryption protocols.',
    icon: 'i-heroicons-credit-card'
  },
  {
    label: 'Can I cancel my course enrollment?',
    content: 'Yes, you can cancel your enrollment within the first 14 days of purchase for a full refund, provided you haven\'t accessed more than 25% of the course materials.',
    icon: 'i-heroicons-arrow-path'
  },
  {
    label: 'How can I contact an instructor?',
    content: 'You can contact instructors directly through the integrated messaging system on the platform after enrolling in their course. Alternatively, you can send an email to our support address, and we will facilitate communication.',
    icon: 'i-heroicons-chat-bubble-left-right'
  }
]
</script> 
