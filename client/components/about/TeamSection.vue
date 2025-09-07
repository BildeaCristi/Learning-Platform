<template>
  <div class="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-lg shadow-sm">
    <h2 class="text-2xl font-semibold mb-6 text-center">Our Leadership Team</h2>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
      <div class="text-center">
        <UAvatar
          size="2xl"
          src="https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=387&q=80"
          alt="CEO"
          class="mx-auto mb-4"
        />
        <h3 class="text-xl font-medium">Bildea Ioan Cristian</h3>
        <p class="text-primary-500 mb-2">CEO & Founder</p>
        <p class="text-gray-600 dark:text-gray-300 text-sm mb-3">
          Former educator with a passion for technology and accessible learning.
        </p>
        <UButton 
          size="sm" 
          color="primary" 
          variant="soft"
          icon="i-heroicons-user-plus"
        >
          Connect
        </UButton>
      </div>
      <div class="text-center">
        <UAvatar
          size="2xl"
          src="https://images.unsplash.com/photo-1502945015378-0e284ca1a5be?ixlib=rb-4.0.3&auto=format&fit=crop&w=388&q=80"
          alt="COO"
          class="mx-auto mb-4"
        />
        <h3 class="text-xl font-medium">Bildea Ioan Cristian</h3>
        <p class="text-primary-500 mb-2">Chief Operations Officer</p>
        <p class="text-gray-600 dark:text-gray-300 text-sm mb-3">
          Expert in educational systems with over 15 years of experience in e-learning.
        </p>
        <UButton 
          size="sm" 
          color="primary" 
          variant="soft"
          icon="i-heroicons-user-plus"
        >
          Connect
        </UButton>
      </div>
      <div class="text-center">
        <UAvatar
          size="2xl"
          src="https://images.unsplash.com/photo-1541844053589-346841d0b34c?ixlib=rb-4.0.3&auto=format&fit=crop&w=387&q=80"
          alt="CTO"
          class="mx-auto mb-4"
        />
        <h3 class="text-xl font-medium">Bildea Ioan Cristian</h3>
        <p class="text-primary-500 mb-2">Chief Technology Officer</p>
        <p class="text-gray-600 dark:text-gray-300 text-sm mb-3">
          Tech innovator dedicated to creating seamless learning experiences.
        </p>
        <UButton 
          size="sm" 
          color="primary" 
          variant="soft"
          icon="i-heroicons-user-plus"
        >
          Connect
        </UButton>
      </div>
    </div>
  </div>
</template> 
