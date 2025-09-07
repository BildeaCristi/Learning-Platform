<template>
  <div class="login-form">
    <Form
      :validation-schema="loginSchema"
      :initial-values="initialValues"
      v-slot="{ errors, isSubmitting }"
      class="space-y-6"
      @submit="onSubmit"
    >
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

      <div class="flex items-center justify-between">
        <Field name="remember" type="checkbox" v-slot="{ field }">
          <UCheckbox 
            :model-value="field.value"
            @update:model-value="field.onChange"
            label="Remember me" 
          />
        </Field>
        <UButton variant="link" color="primary" size="xs" to="/auth/reset-password">
          Forgot password?
        </UButton>
      </div>

      <UButton
        type="submit"
        color="primary"
        block
        :loading="isSubmitting"
        :disabled="isSubmitting"
        class="mt-6"
      >
        Login
      </UButton>
    </Form>
  </div>
</template>

<script setup lang="ts">
import { Form, Field } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';
import { z } from 'zod';
import { ref } from 'vue';
import { useLoginMutation } from '~/composables/useApiQueries';

const zodLoginSchema = z.object({
  email: z.string()
    .email('Please enter a valid email address')
    .min(1, 'Email is required'),
  password: z.string()
    .min(6, 'Password must be at least 6 characters')
    .min(1, 'Password is required'),
  remember: z.boolean().optional().default(false)
});

const loginSchema = toTypedSchema(zodLoginSchema);

const showPassword = ref(false);

const initialValues = ref({
  email: '',
  password: '',
  remember: false
});

const loginMutation = useLoginMutation();

const onSubmit = (values: any) => {
  loginMutation.mutate({
    email: values.email,
    password: values.password
  });
};
</script>

<style scoped>
.login-form {
  width: 100%;
}
</style> 
