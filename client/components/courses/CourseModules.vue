<template>
  <div class="space-y-6">
    <div v-if="!safeModules || safeModules.length === 0" class="text-center py-12 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
      <div class="w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
        <UIcon name="i-heroicons-book-open" class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No Course Content Available</h3>
      <p class="text-gray-600 dark:text-gray-400 max-w-sm mx-auto">The instructor has not added any modules or lessons to this course yet.</p>
    </div>
    
    <div v-else class="space-y-6">
      <!-- Course Content Summary -->
      <div class="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 rounded-xl p-6 border border-primary-200 dark:border-primary-800">
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <div class="w-12 h-12 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-academic-cap" class="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Course Content</h3>
              <p class="text-sm text-gray-600 dark:text-gray-400">
                {{ safeModules.length }} module{{ safeModules.length !== 1 ? 's' : '' }} • 
                {{ totalLessons }} lesson{{ totalLessons !== 1 ? 's' : '' }}
              </p>
            </div>
          </div>
          <div class="text-right">
            <div class="text-2xl font-bold text-primary-600 dark:text-primary-400">{{ totalLessons }}</div>
            <div class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Total Lessons</div>
          </div>
        </div>
      </div>

      <!-- Modules Accordion -->
      <div class="space-y-4">
        <div 
          v-for="(module, moduleIndex) in safeModules" 
          :key="moduleIndex" 
          class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow duration-200"
        >
          <!-- Module Header -->
          <button
            @click="toggleModule(moduleIndex)"
            class="w-full px-6 py-4 text-left focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-inset"
            :class="[
              openModules.includes(moduleIndex) 
                ? 'bg-primary-50 dark:bg-primary-900/20' 
                : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
            ]"
          >
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-4">
                <div class="w-10 h-10 rounded-lg flex items-center justify-center"
                     :class="[
                       openModules.includes(moduleIndex)
                         ? 'bg-primary-100 dark:bg-primary-800'
                         : 'bg-gray-100 dark:bg-gray-700'
                     ]">
                  <UIcon 
                    :name="openModules.includes(moduleIndex) ? 'i-heroicons-folder-open' : 'i-heroicons-folder'" 
                    class="w-5 h-5"
                    :class="[
                      openModules.includes(moduleIndex)
                        ? 'text-primary-600 dark:text-primary-400'
                        : 'text-gray-500 dark:text-gray-400'
                    ]"
                  />
                </div>
                <div>
                  <h4 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    Module {{ moduleIndex + 1 }}: {{ module.title || 'Untitled Module' }}
                  </h4>
                  <p class="text-sm text-gray-600 dark:text-gray-400">
                    {{ module.lessons?.length || 0 }} lesson{{ (module.lessons?.length || 0) !== 1 ? 's' : '' }}
                  </p>
                </div>
              </div>
              <div class="flex items-center space-x-3">
                <UBadge 
                  :color="(module.lessons?.length || 0) > 0 ? 'primary' : 'gray'" 
                  size="sm"
                  class="px-3 py-1"
                >
                  {{ module.lessons?.length || 0 }} lessons
                </UBadge>
                <UIcon 
                  name="i-heroicons-chevron-down" 
                  class="w-5 h-5 text-gray-400 transition-transform duration-200"
                  :class="{ 'rotate-180': openModules.includes(moduleIndex) }"
                />
              </div>
            </div>
          </button>

          <!-- Module Content -->
          <div 
            v-if="openModules.includes(moduleIndex)"
            class="border-t border-gray-200 dark:border-gray-700"
          >
            <div v-if="!module.lessons || module.lessons.length === 0" class="px-6 py-8 text-center">
              <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <UIcon name="i-heroicons-document" class="w-8 h-8 text-gray-400" />
              </div>
              <p class="text-gray-500 dark:text-gray-400">No lessons in this module yet</p>
            </div>
            
            <div v-else class="divide-y divide-gray-100 dark:divide-gray-700">
              <div 
                v-for="(lesson, lessonIndex) in module.lessons" 
                :key="lessonIndex" 
                class="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors duration-150"
              >
                <div class="flex items-center space-x-4">
                  <div class="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                    <UIcon name="i-heroicons-play-circle" class="w-4 h-4 text-green-600 dark:text-green-400" />
                  </div>
                  <div class="flex-grow min-w-0">
                    <div class="flex items-center justify-between">
                      <h5 class="font-medium text-gray-900 dark:text-gray-100 truncate">
                        Lesson {{ lessonIndex + 1 }}: {{ lesson.title || 'Untitled Lesson' }}
                      </h5>
                      <div class="flex items-center space-x-2 ml-4">
                        <UIcon name="i-heroicons-clock" class="w-4 h-4 text-gray-400" />
                        <span class="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                          {{ lesson.duration || 'Duration TBD' }}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Module } from '~/types/models'

const props = defineProps<{
  modules?: Module[]
}>()

const openModules = ref<number[]>([])

const safeModules = computed(() => {
  if (!props.modules) return [];
  
  return props.modules.filter(module => !!module).map(module => {
    return {
      ...module,
      title: module.title || 'Untitled Module',
      lessons: Array.isArray(module.lessons) ? module.lessons : []
    };
  });
});

const totalLessons = computed(() => {
  return safeModules.value.reduce((total, module) => total + (module.lessons?.length || 0), 0)
})

const toggleModule = (moduleIndex: number) => {
  const index = openModules.value.indexOf(moduleIndex)
  if (index > -1) {
    openModules.value.splice(index, 1)
  } else {
    openModules.value.push(moduleIndex)
  }
}
</script> 
