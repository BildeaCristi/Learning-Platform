<template>
  <UContainer class="py-12 pt-24">
    <h1 class="text-3xl font-bold mb-8 text-center">Contact Us</h1>
    
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
      <!-- Contact Form -->
      <ContactForm @message-sent="handleMessageSent" />
      
      <!-- Contact Information -->
      <ContactInfo />
    </div>
    
    <!-- Map Section -->
    <div class="mb-12">
      <LocationMap />
    </div>
    
    <!-- Newsletter Section -->
    <div class="mb-12">
      <NewsletterSection @subscribe="subscribeNewsletter" @subscription-error="handleSubscriptionError" />
    </div>
    
    <!-- FAQ Section -->
    <FAQSection />
  </UContainer>
</template>

<script setup>
import { ref } from 'vue'
import ContactForm from '~/components/contact/ContactForm.vue'
import ContactInfo from '~/components/contact/ContactInfo.vue'
import LocationMap from '~/components/contact/LocationMap.vue'
import NewsletterSection from '~/components/contact/NewsletterSection.vue'
import FAQSection from '~/components/contact/FAQSection.vue'

const snackbar = useSnackbar();

function handleMessageSent() {
  snackbar.add({
    type: 'success',
    text: 'Message sent successfully!'
  })
}

function subscribeNewsletter(email) {
  snackbar.add({
    type: 'success',
    text: `Successfully subscribed with ${email}!`
  })
}

function handleSubscriptionError(message) {
  snackbar.add({
    type: 'error',
    text: message
  })
}
</script>
