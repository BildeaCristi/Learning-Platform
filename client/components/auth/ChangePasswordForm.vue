<template>
  <div class="change-password-form">
    <Form
      :validation-schema="changePasswordSchema"
      :initial-values="initialValues"
      v-slot="{ errors, isSubmitting }"
      class="space-y-6"
      @submit="onSubmit"
    >
      <UFormGroup
        label="Current Password"
        name="currentPassword"
        :required="true"
      >
        <Field
          name="currentPassword"
          v-slot="{ field, errorMessage }"
        >
          <UInputGroup>
            <UInput
              :model-value="field.value"
              @update:model-value="field.onChange"
              :type="showCurrentPassword ? 'text' : 'password'"
              placeholder="••••••••"
              :error="!!errorMessage"
              autocomplete="current-password"
              :ui="{ 
                base: 'relative block w-full transition-all duration-200',
                rounded: 'rounded-md',
                size: {
                  sm: 'py-1.5 text-sm leading-5 h-9',
                  md: 'py-2 text-base leading-6 h-11',
                },
                variant: {
                  outline: 'shadow-sm bg-transparent dark:text-white border border-gray-300 focus:ring-primary-500 focus:border-primary-500 dark:border-gray-700 dark:focus:ring-primary-400 dark:focus:border-primary-400',
                }
              }"
            />
            <template #trailing>
              <UButton
                :icon="showCurrentPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
                color="gray"
                variant="ghost"
                @click="showCurrentPassword = !showCurrentPassword"
                aria-label="Toggle password visibility"
              />
            </template>
          </UInputGroup>
          <p v-if="errorMessage" class="mt-1 text-sm text-red-500">{{ errorMessage }}</p>
        </Field>
      </UFormGroup>

      <UFormGroup
        label="New Password"
        name="newPassword"
        :required="true"
      >
        <Field
          name="newPassword"
          v-slot="{ field, errorMessage }"
        >
          <UInputGroup>
            <UInput
              :model-value="field.value"
              @update:model-value="field.onChange"
              :type="showNewPassword ? 'text' : 'password'"
              placeholder="••••••••"
              :error="!!errorMessage"
              autocomplete="new-password"
              :ui="{ 
                base: 'relative block w-full transition-all duration-200',
                rounded: 'rounded-md',
                size: {
                  sm: 'py-1.5 text-sm leading-5 h-9',
                  md: 'py-2 text-base leading-6 h-11',
                },
                variant: {
                  outline: 'shadow-sm bg-transparent dark:text-white border border-gray-300 focus:ring-primary-500 focus:border-primary-500 dark:border-gray-700 dark:focus:ring-primary-400 dark:focus:border-primary-400',
                }
              }"
            />
            <template #trailing>
              <UButton
                :icon="showNewPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
                color="gray"
                variant="ghost"
                @click="showNewPassword = !showNewPassword"
                aria-label="Toggle password visibility"
              />
            </template>
          </UInputGroup>
          <p v-if="errorMessage" class="mt-1 text-sm text-red-500">{{ errorMessage }}</p>
        </Field>
      </UFormGroup>

      <UFormGroup
        label="Confirm New Password"
        name="confirmPassword"
        :required="true"
      >
        <Field
          name="confirmPassword"
          v-slot="{ field, errorMessage }"
        >
          <UInput
            :model-value="field.value"
            @update:model-value="field.onChange"
            type="password"
            placeholder="••••••••"
            :error="!!errorMessage"
            autocomplete="new-password"
            :ui="{ 
              base: 'relative block w-full transition-all duration-200',
              rounded: 'rounded-md',
              size: {
                sm: 'py-1.5 text-sm leading-5 h-9',
                md: 'py-2 text-base leading-6 h-11',
              },
              variant: {
                outline: 'shadow-sm bg-transparent dark:text-white border border-gray-300 focus:ring-primary-500 focus:border-primary-500 dark:border-gray-700 dark:focus:ring-primary-400 dark:focus:border-primary-400',
              }
            }"
          />
          <p v-if="errorMessage" class="mt-1 text-sm text-red-500">{{ errorMessage }}</p>
        </Field>
      </UFormGroup>

      <UButton
        type="submit"
        color="primary"
        block
        :loading="isSubmitting"
        :disabled="isSubmitting"
        class="mt-6"
      >
        Change Password
      </UButton>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { Form, Field } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { z } from 'zod';
import { ref } from 'vue';
import { useChangePasswordMutation } from '~/composables/useApiQueries';
import { useNotification } from '~/composables/useNotification';
import { useRouter } from 'vue-router';

const showCurrentPassword = ref(false);
const showNewPassword = ref(false);

const zodChangePasswordSchema = z.object({
  currentPassword: z.string()
    .min(1, 'Current password is required'),
  newPassword: z.string()
    .min(6, 'New password must be at least 6 characters')
    .regex(/[A-Z]/, 'New password must contain at least one uppercase letter')
    .regex(/\d/, 'New password must contain at least one number')
    .min(1, 'New password is required'),
  confirmPassword: z.string()
    .min(1, 'Please confirm your new password'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const changePasswordSchema = toTypedSchema(zodChangePasswordSchema);

const initialValues = ref({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});

const changePasswordMutation = useChangePasswordMutation();

const emit = defineEmits(['success']);

const onSubmit = (values: any) => {
  const token = document.cookie
    .split('; ')
    .find(row => row.startsWith('auth_token='))?.split('=')[1];
  
  if (!token) {
    const { showError } = useNotification();
    showError('You must be logged in to change your password. Please log in again.');
    return;
  }

  changePasswordMutation.mutate({
    currentPassword: values.currentPassword,
    newPassword: values.newPassword
  }, {
    onSuccess: (data) => {
      if (data.isSuccess) {
        initialValues.value = {
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        };
        
        emit('success');
      } else if (data.errors?.includes('Unauthorized')) {
        const { showError } = useNotification();
        showError('Your session has expired. Please log in again.');
        const router = useRouter();
        setTimeout(() => router.push('/auth'), 2000);
      }
    },
    onError: (error) => {
      console.error('Change password error:', error);
    }
  });
};
</script>

<style scoped>
.change-password-form {
  width: 100%;
}
</style> 
