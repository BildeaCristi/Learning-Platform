<template>
  <section class="py-8 px-4 max-w-6xl mx-auto space-y-6 pt-24">
    <div v-if="loading" class="flex justify-center items-center h-40">
      <UIcon name="i-heroicons-arrow-path" class="h-8 w-8 animate-spin text-primary-500" />
    </div>
    
    <template v-else>
      <div class="flex justify-between items-center mb-6">
        <h1 class="text-2xl font-bold">User Profile</h1>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <!-- Profile Sidebar -->
        <div class="md:col-span-1">
          <UCard>
            <div class="flex flex-col items-center space-y-4">
              <div class="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                <UIcon v-if="!userData?.profileImage" name="i-heroicons-user-circle" class="w-full h-full text-gray-400" />
                <NuxtImg 
                  v-else 
                  :src="userData.profileImage" 
                  alt="Profile image" 
                  class="w-full h-full object-cover"
                  preset="avatar"
                  loading="lazy"
                />
              </div>
              
              <h2 class="text-lg font-semibold">{{ userData?.name || 'User' }}</h2>
              <p class="text-sm text-gray-500">{{ userData?.email || 'user@example.com' }}</p>
              
              <!-- Display course information based on role -->
              <div class="flex items-center text-sm">
                <UBadge size="sm" color="primary" class="mr-2">{{ userData?.role === 'professor' ? 'Professor' : 'Student' }}</UBadge>
                <span v-if="userData?.role === 'student'">
                  {{ userData?.enrolledCourses?.length || 0 }} enrolled courses
                </span>
                <span v-else-if="userData?.role === 'professor'">
                  {{ userData?.createdCourses?.length || 0 }} created courses
                </span>
              </div>
              
              <UButton size="sm" color="primary" class="w-full">
                <UIcon name="i-heroicons-pencil-square" class="mr-1" /> Edit Profile
              </UButton>
            </div>
          </UCard>
        </div>
        
        <!-- Profile Content -->
        <div class="md:col-span-3">
          <UCard>
            <h3 class="text-lg font-semibold mb-4">Profile Information</h3>
            
            <div class="space-y-4">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                  <p class="text-gray-900 dark:text-gray-100 border p-2 rounded-md bg-gray-50 dark:bg-gray-800">
                    {{ userData?.name || 'Not provided' }}
                  </p>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                  <p class="text-gray-900 dark:text-gray-100 border p-2 rounded-md bg-gray-50 dark:bg-gray-800">
                    {{ userData?.email || 'Not provided' }}
                  </p>
                </div>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                  <p class="text-gray-900 dark:text-gray-100 border p-2 rounded-md bg-gray-50 dark:bg-gray-800">
                    {{ userData?.role === 'professor' ? 'Professor' : 'Student' }}
                    <span class="ml-2 text-sm text-gray-500">
                      <template v-if="userData?.role === 'student'">
                        ({{ userData?.enrolledCourses?.length || 0 }} enrolled courses)
                      </template>
                      <template v-else-if="userData?.role === 'professor'">
                        ({{ userData?.createdCourses?.length || 0 }} created courses)
                      </template>
                    </span>
                  </p>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Preferred Language</label>
                  <p class="text-gray-900 dark:text-gray-100 border p-2 rounded-md bg-gray-50 dark:bg-gray-800">
                    {{ getLanguageName(userData?.preferredLanguage) }}
                  </p>
                </div>
              </div>
            </div>
            
            <h3 class="text-lg font-semibold mt-8 mb-4">Account Information</h3>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Account Created</label>
                <p class="text-gray-900 dark:text-gray-100 border p-2 rounded-md bg-gray-50 dark:bg-gray-800">
                  {{ userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString() : 'Not available' }}
                </p>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Last Updated</label>
                <p class="text-gray-900 dark:text-gray-100 border p-2 rounded-md bg-gray-50 dark:bg-gray-800">
                  {{ userData?.updatedAt ? new Date(userData.updatedAt).toLocaleDateString() : 'Not available' }}
                </p>
              </div>
            </div>
            
            <div class="border-t border-gray-200 dark:border-gray-700 mt-8 pt-6">
              <div v-if="!showChangePasswordForm">
                <p class="text-sm text-gray-500 mb-4">Account management options</p>
                <div class="flex flex-wrap gap-3">
                  <UButton color="gray" size="sm" @click="showChangePasswordForm = true">
                    Change Password
                  </UButton>
                  <UButton color="red" variant="soft" size="sm">
                    Delete Account
                  </UButton>
                </div>
              </div>
              
              <div v-else>
                <div class="flex justify-between items-center mb-4">
                  <h4 class="text-md font-medium">Change Password</h4>
                  <UButton 
                    color="gray" 
                    variant="ghost" 
                    size="sm" 
                    icon="i-heroicons-x-mark"
                    @click="showChangePasswordForm = false"
                  />
                </div>
                <ChangePasswordForm @success="showChangePasswordForm = false" />
              </div>
            </div>
          </UCard>
        </div>
      </div>
    </template>
  </section>
  
  <ScrollToTop />
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { useNotification } from '~/composables/useNotification'
import ChangePasswordForm from '~/components/auth/ChangePasswordForm.vue'
import { getLanguageName } from '~/utils/language'

const { user } = useAuth()
const { showSuccess } = useNotification()
const loading = ref(true)
const userData = ref<any>(null)
const showChangePasswordForm = ref(false)



onMounted(() => {
  if (user.value) {
    userData.value = user.value
    showSuccess('Profile loaded')
  }
  loading.value = false
})
</script> 
