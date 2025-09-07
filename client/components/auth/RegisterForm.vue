<template>
  <div class="register-form">
    <Form
      :validation-schema="registerSchema"
      :initial-values="initialValues"
      v-slot="{ errors, isSubmitting }"
      class="space-y-6"
      @submit="onSubmit"
    >
      <!-- Profile Image Upload -->
      <ProfileImageUpload v-model="profileImageUrl" />

      <UFormGroup
        label="Full Name"
        name="name"
        :required="true"
      >
        <Field
          name="name"
          v-slot="{ field, errorMessage }"
        >
          <UInput
            :model-value="field.value"
            @update:model-value="field.onChange"
            type="text"
            placeholder="John Doe"
            :error="!!errorMessage"
            autocomplete="name"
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

      <UFormGroup
        label="Email"
        name="email"
        :required="true"
      >
        <Field
          name="email"
          v-slot="{ field, errorMessage }"
        >
          <UInput
            :model-value="field.value"
            @update:model-value="field.onChange"
            type="email"
            placeholder="name@example.com"
            :error="!!errorMessage"
            autocomplete="email"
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

      <UFormGroup
        label="Password"
        name="password"
        :required="true"
      >
        <Field
          name="password"
          v-slot="{ field, errorMessage }"
        >
          <UInputGroup>
            <UInput
              :model-value="field.value"
              @update:model-value="field.onChange"
              :type="showPassword ? 'text' : 'password'"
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
                :icon="showPassword ? 'i-heroicons-eye-slash' : 'i-heroicons-eye'"
                color="gray"
                variant="ghost"
                @click="showPassword = !showPassword"
                aria-label="Toggle password visibility"
              />
            </template>
          </UInputGroup>
          <p v-if="errorMessage" class="mt-1 text-sm text-red-500">{{ errorMessage }}</p>
        </Field>
      </UFormGroup>

      <UFormGroup
        label="Confirm Password"
        name="passwordConfirm"
        :required="true"
      >
        <Field
          name="passwordConfirm"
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

      <UFormGroup
        label="Role"
        name="role"
        :required="true"
      >
        <Field name="role" v-slot="{ field, errorMessage }">
          <USelect
            :model-value="field.value"
            @update:model-value="field.onChange"
            :options="roleOptions"
            :error="!!errorMessage"
            placeholder="Select role"
          />
          <p v-if="errorMessage" class="mt-1 text-sm text-red-500">{{ errorMessage }}</p>
        </Field>
      </UFormGroup>

      <UFormGroup
        label="Preferred Language"
        name="preferredLanguage"
        :required="true"
      >
        <Field name="preferredLanguage" v-slot="{ field, errorMessage }">
          <USelect
            :model-value="field.value"
            @update:model-value="field.onChange"
            :options="languageOptions"
            :error="!!errorMessage"
            placeholder="Select language"
          />
          <p v-if="errorMessage" class="mt-1 text-sm text-red-500">{{ errorMessage }}</p>
        </Field>
      </UFormGroup>

      <div class="mt-4">
        <Field name="acceptTerms" type="checkbox" v-slot="{ field, errorMessage }">
          <div class="flex items-start">
            <UCheckbox 
              :model-value="field.value"
              @update:model-value="field.onChange"
              :required="true" 
              label="I accept the terms and conditions" 
            />
          </div>
          <p v-if="errorMessage" class="mt-1 text-sm text-red-500">{{ errorMessage }}</p>
        </Field>
      </div>

      <UButton
        type="submit"
        color="primary"
        block
        :loading="isSubmitting || isUploading"
        :disabled="isSubmitting || isUploading"
        class="mt-6"
      >
        Register
      </UButton>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { Form, Field } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { z } from 'zod';
import { ref } from 'vue';
import { useRegisterMutation } from '~/composables/useApiQueries';
import { useUserLanguage } from '~/composables/useUserLanguage';
import ProfileImageUpload from './ProfileImageUpload.vue';
import { useNotification } from '~/composables/useNotification';
import { blobToBase64 } from '~/utils/imageUpload';

const showPassword = ref(false);
const profileImageUrl = ref<string | null>(null);
const isUploading = ref(false);
const { showError, showSuccess } = useNotification();

const { getCurrentLanguage } = useUserLanguage();

const roleOptions = [
  { label: 'Student', value: 'student' },
  { label: 'Professor', value: 'professor' }
];

const languageOptions = [
  { label: 'English', value: 'en' },
  { label: 'Romanian', value: 'ro' },
  { label: 'French', value: 'fr' },
  { label: 'German', value: 'de' },
  { label: 'Spanish', value: 'es' }
];

const zodRegisterSchema = z.object({
  name: z.string()
    .min(3, 'Full name must be at least 3 characters')
    .min(1, 'Full name is required'),
  email: z.string()
    .email('Please enter a valid email address')
    .min(1, 'Email is required'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/\d/, 'Password must contain at least one number')
    .min(1, 'Password is required'),
  passwordConfirm: z.string()
    .min(1, 'Please confirm your password'),
  role: z.enum(['student', 'professor'], {
    errorMap: () => ({ message: 'Please select a role' }),
  }),
  preferredLanguage: z.string()
    .min(1, 'Please select a language'),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the terms and conditions' }),
  }),
}).refine((data) => data.password === data.passwordConfirm, {
  message: "Passwords don't match",
  path: ["passwordConfirm"],
});

const registerSchema = toTypedSchema(zodRegisterSchema);

const registerMutation = useRegisterMutation();

const initialValues = ref({
  name: '',
  email: '',
  password: '',
  passwordConfirm: '',
  role: 'student',
  preferredLanguage: getCurrentLanguage(),
  acceptTerms: false
});

const onSubmit = async (values: any) => {
  try {

    registerMutation.mutate({
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.role,
      preferredLanguage: values.preferredLanguage,
      profileImage: profileImageUrl.value || undefined
    });
  } catch (error) {
    console.error('Error preparing registration data:', error);
    showError('Something went wrong. Please try again.');
  }
};
</script>

<style scoped>
.register-form {
  width: 100%;
}
</style> 
