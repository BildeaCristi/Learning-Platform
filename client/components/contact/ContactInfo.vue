<template>
  <div class="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
    <h2 class="text-xl font-semibold mb-6">Contact Information</h2>
    
    <div class="space-y-6">
      <!-- Address -->
      <div>
        <h3 class="font-medium mb-1">Address</h3>
        <p class="text-gray-600 dark:text-gray-300">
          123 Example Street, Bucharest, Romania
        </p>
      </div>
      
      <!-- Program -->
      <div>
        <h3 class="font-medium mb-1">Business Hours</h3>
        <p class="text-gray-600 dark:text-gray-300">
          Monday - Friday: 9:00 AM - 6:00 PM<br>
          Saturday - Sunday: Closed
        </p>
      </div>
      
      <!-- Direct Contact -->
      <div>
        <h3 class="font-medium mb-1">Contact</h3>
        <div class="space-y-2">
          <div class="flex items-center">
            <UIcon name="i-heroicons-phone" class="mr-2 text-primary-500" />
            <span>+40 123 456 789</span>
          </div>
          <div class="flex items-center">
            <UIcon name="i-heroicons-envelope" class="mr-2 text-primary-500" />
            <a href="mailto:contact@eduventure.com" class="text-primary-500 hover:underline">
              contact@eduventure.com
            </a>
          </div>
        </div>
      </div>
      
      <!-- Social Media -->
      <div>
        <h3 class="font-medium mb-2">Social Media</h3>
        <div class="flex space-x-3">
          <a href="#" class="text-gray-600 hover:text-primary-500 transition-colors">
            <UIcon name="i-heroicons-globe-alt" class="h-6 w-6" />
          </a>
          <a href="#" class="text-gray-600 hover:text-primary-500 transition-colors">
            <UIcon name="i-simple-icons-facebook" class="h-6 w-6" />
          </a>
          <a href="#" class="text-gray-600 hover:text-primary-500 transition-colors">
            <UIcon name="i-simple-icons-instagram" class="h-6 w-6" />
          </a>
          <a href="#" class="text-gray-600 hover:text-primary-500 transition-colors">
            <UIcon name="i-simple-icons-linkedin" class="h-6 w-6" />
          </a>
        </div>
      </div>
    </div>
  </div>
</template> 
