<template>
  <div class="profile-image-upload">
    <!-- Profile Image Preview -->
    <div class="flex justify-center mb-4">
      <div class="relative">
        <div 
          class="h-24 w-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden border-2 border-primary-100 dark:border-primary-900"
        >
          <img 
            v-if="modelValue" 
            :src="modelValue" 
            class="h-full w-full object-cover"
            alt="Profile Preview" 
            loading="lazy"
          />
          <UIcon 
            v-else 
            name="i-heroicons-user-circle" 
            class="h-16 w-16 text-gray-400 dark:text-gray-500" 
          />
        </div>
        <div 
          class="absolute bottom-0 right-0 bg-primary-500 rounded-full p-1 cursor-pointer shadow-md"
          @click="triggerFileInput"
        >
          <UIcon name="i-heroicons-camera" class="h-5 w-5 text-white" />
        </div>
      </div>
    </div>

    <!-- Hidden File Input -->
    <input 
      ref="fileInput"
      type="file"
      accept="image/*"
      class="hidden"
      @change="handleFileUpload"
    />

    <!-- Status Messages -->
    <div class="text-center">
      <p class="text-sm text-gray-500 dark:text-gray-400">
        Click to upload profile image
      </p>
      <p v-if="errorMessage" class="mt-1 text-sm text-red-500">{{ errorMessage }}</p>
      <p v-if="isUploading" class="mt-1 text-sm text-blue-500">Uploading image...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineProps, defineEmits, onUnmounted } from 'vue';
import { uploadToImgBB } from '~/utils/imageUpload';
import { useNotification } from '~/composables/useNotification';

const props = defineProps<{
  modelValue: string | null
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | null): void
}>();

const fileInput = ref<HTMLInputElement | null>(null);
const isUploading = ref(false);
const errorMessage = ref<string | null>(null);
const { showError, showSuccess } = useNotification();


const triggerFileInput = () => {
  if (fileInput.value) {
    fileInput.value.click();
  }
};

const handleFileUpload = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  
  if (!file) return;
  
  if (!file.type.startsWith('image/')) {
    showError('Please select an image file');
    return;
  }
  
  try {
    errorMessage.value = null;
    isUploading.value = true;
    errorMessage.value = 'Uploading image to cloud...';
    
    const imageUrl = await uploadToImgBB(file);
    
    emit('update:modelValue', imageUrl);
    
    isUploading.value = false;
    errorMessage.value = null;
    
    showSuccess('Profile image uploaded successfully!');
  } catch (error: any) {
    isUploading.value = false;
    
    if (error.message && error.message.includes('too large')) {
      errorMessage.value = error.message;
    } else {
      errorMessage.value = 'Failed to upload image. Please try again.';
    }
    
    console.error('Image upload error:', error);
    if (fileInput.value) {
      fileInput.value.value = '';
    }
  }
};
</script>

<style scoped>
.profile-image-upload {
  width: 100%;
}
</style> 
