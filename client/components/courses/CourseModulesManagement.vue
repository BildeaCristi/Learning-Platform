<template>
  <div class="space-y-6">
    <div v-if="!safeModules || safeModules.length === 0" class="text-center py-12 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl border border-gray-200 dark:border-gray-700">
      <div class="w-20 h-20 mx-auto mb-4 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
        <UIcon name="i-heroicons-book-open" class="w-10 h-10 text-gray-400" />
      </div>
      <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No Course Content Yet</h3>
      <p class="text-gray-600 dark:text-gray-400 max-w-sm mx-auto mb-4">Start building your course by adding modules and lessons.</p>
      <UButton
        color="primary"
        icon="i-heroicons-plus"
        @click="$emit('add-module')"
      >
        Add Your First Module
      </UButton>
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
              <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Course Content Overview</h3>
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

      <!-- Modules Management -->
      <div class="space-y-4">
        <div 
          v-for="(module, moduleIndex) in safeModules" 
          :key="moduleIndex" 
          class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow duration-200"
        >
          <!-- Module Header -->
          <div class="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-4">
                <div class="w-10 h-10 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
                  <UIcon name="i-heroicons-folder" class="w-5 h-5 text-primary-600 dark:text-primary-400" />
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
                <UButton
                  color="gray"
                  variant="ghost"
                  icon="i-heroicons-pencil-square"
                  size="sm"
                  @click="editModule(moduleIndex)"
                >
                  Edit
                </UButton>
                <UButton
                  color="red"
                  variant="ghost"
                  icon="i-heroicons-trash"
                  size="sm"
                  @click="deleteModule(moduleIndex)"
                >
                  Delete
                </UButton>
                <UButton
                  color="gray"
                  variant="ghost"
                  :icon="openModules.includes(moduleIndex) ? 'i-heroicons-chevron-up' : 'i-heroicons-chevron-down'"
                  size="sm"
                  @click="toggleModule(moduleIndex)"
                />
              </div>
            </div>
          </div>

          <!-- Module Content -->
          <div v-if="openModules.includes(moduleIndex)" class="p-6">
            <div v-if="!module.lessons || module.lessons.length === 0" class="text-center py-8">
              <div class="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <UIcon name="i-heroicons-document" class="w-8 h-8 text-gray-400" />
              </div>
              <p class="text-gray-500 dark:text-gray-400 mb-4">No lessons in this module yet</p>
              <UButton
                color="primary"
                variant="soft"
                icon="i-heroicons-plus"
                size="sm"
                @click="addLesson(moduleIndex)"
              >
                Add First Lesson
              </UButton>
            </div>
            
            <div v-else class="space-y-4">
              <div class="flex items-center justify-between mb-4">
                <h5 class="font-medium text-gray-900 dark:text-gray-100">Lessons</h5>
                <UButton
                  color="primary"
                  variant="soft"
                  icon="i-heroicons-plus"
                  size="sm"
                  @click="addLesson(moduleIndex)"
                >
                  Add Lesson
                </UButton>
              </div>
              
              <div class="grid gap-4">
                <div 
                  v-for="(lesson, lessonIndex) in module.lessons" 
                  :key="lessonIndex" 
                  class="bg-gray-50 dark:bg-gray-700/30 rounded-lg p-4 border border-gray-200 dark:border-gray-600"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4 flex-grow">
                      <div class="w-8 h-8 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center flex-shrink-0">
                        <UIcon name="i-heroicons-play-circle" class="w-4 h-4 text-green-600 dark:text-green-400" />
                      </div>
                      <div class="flex-grow min-w-0">
                        <div class="flex items-center justify-between">
                          <h6 class="font-medium text-gray-900 dark:text-gray-100 truncate">
                            Lesson {{ lessonIndex + 1 }}: {{ lesson.title || 'Untitled Lesson' }}
                          </h6>
                          <div class="flex items-center space-x-4 ml-4">
                            <div class="flex items-center space-x-2">
                              <UIcon name="i-heroicons-clock" class="w-4 h-4 text-gray-400" />
                              <span class="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                                {{ lesson.duration || 'Duration TBD' }}
                              </span>
                            </div>
                            <div class="flex items-center space-x-2">
                              <UButton
                                color="gray"
                                variant="ghost"
                                icon="i-heroicons-pencil-square"
                                size="xs"
                                @click="editLesson(moduleIndex, lessonIndex)"
                              />
                              <UButton
                                color="red"
                                variant="ghost"
                                icon="i-heroicons-trash"
                                size="xs"
                                @click="deleteLesson(moduleIndex, lessonIndex)"
                              />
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
      </div>
    </div>
  </div>

  <!-- Edit Module Modal -->
  <UModal v-model="showEditModuleModal">
    <UCard class="max-w-md mx-auto w-full">
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold">Edit Module</h3>
          <UButton
            color="gray"
            variant="ghost"
            icon="i-heroicons-x-mark"
            @click="showEditModuleModal = false"
          />
        </div>
      </template>
      
      <div class="space-y-4">
        <UFormGroup label="Module Title" name="title">
          <UInput v-model="editingModule.title" placeholder="Enter module title" />
        </UFormGroup>
      </div>
      
      <template #footer>
        <div class="flex flex-col sm:flex-row justify-end gap-2">
          <UButton
            color="gray"
            variant="soft"
            @click="showEditModuleModal = false"
            class="w-full sm:w-auto order-2 sm:order-1"
          >
            Cancel
          </UButton>
          <UButton
            color="primary"
            @click="saveModule"
            class="w-full sm:w-auto order-1 sm:order-2"
          >
            Save Changes
          </UButton>
        </div>
      </template>
    </UCard>
  </UModal>

  <!-- Edit Lesson Modal -->
  <UModal v-model="showEditLessonModal">
    <UCard class="max-w-md mx-auto w-full">
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold">Edit Lesson</h3>
          <UButton
            color="gray"
            variant="ghost"
            icon="i-heroicons-x-mark"
            @click="showEditLessonModal = false"
          />
        </div>
      </template>
      
      <div class="space-y-4">
        <UFormGroup label="Lesson Title" name="title">
          <UInput v-model="editingLesson.title" placeholder="Enter lesson title" />
        </UFormGroup>
        <UFormGroup label="Duration" name="duration">
          <UInput v-model="editingLesson.duration" placeholder="e.g., 1h 30min" />
        </UFormGroup>
      </div>
      
      <template #footer>
        <div class="flex flex-col sm:flex-row justify-end gap-2">
          <UButton
            color="gray"
            variant="soft"
            @click="showEditLessonModal = false"
            class="w-full sm:w-auto order-2 sm:order-1"
          >
            Cancel
          </UButton>
          <UButton
            color="primary"
            @click="saveLesson"
            class="w-full sm:w-auto order-1 sm:order-2"
          >
            Save Changes
          </UButton>
        </div>
      </template>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
import { computed, ref, reactive } from 'vue'
import type { Module, Lesson } from '~/types/models'

const props = defineProps<{
  modules?: Module[]
}>()

const emit = defineEmits<{
  'update:modules': [modules: Module[]]
  'add-module': []
}>()

const openModules = ref<number[]>([])

const showEditModuleModal = ref(false)
const showEditLessonModal = ref(false)

const editingModuleIndex = ref(-1)
const editingLessonIndex = ref(-1)
const editingModule = reactive({ title: '' })
const editingLesson = reactive({ title: '', duration: '' })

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

const editModule = (moduleIndex: number) => {
  editingModuleIndex.value = moduleIndex
  editingModule.title = safeModules.value[moduleIndex].title
  showEditModuleModal.value = true
}

const deleteModule = (moduleIndex: number) => {
  const updatedModules = [...safeModules.value]
  updatedModules.splice(moduleIndex, 1)
  emit('update:modules', updatedModules)
}

const saveModule = () => {
  if (editingModuleIndex.value >= 0) {
    const updatedModules = [...safeModules.value]
    updatedModules[editingModuleIndex.value].title = editingModule.title
    emit('update:modules', updatedModules)
  }
  showEditModuleModal.value = false
}

const addLesson = (moduleIndex: number) => {
  const updatedModules = [...safeModules.value]
  if (!updatedModules[moduleIndex].lessons) {
    updatedModules[moduleIndex].lessons = []
  }
  updatedModules[moduleIndex].lessons.push({
    title: '',
    duration: ''
  })
  emit('update:modules', updatedModules)
}

const editLesson = (moduleIndex: number, lessonIndex: number) => {
  editingModuleIndex.value = moduleIndex
  editingLessonIndex.value = lessonIndex
  const lesson = safeModules.value[moduleIndex].lessons[lessonIndex]
  editingLesson.title = lesson.title
  editingLesson.duration = lesson.duration
  showEditLessonModal.value = true
}

const deleteLesson = (moduleIndex: number, lessonIndex: number) => {
  const updatedModules = [...safeModules.value]
  updatedModules[moduleIndex].lessons.splice(lessonIndex, 1)
  emit('update:modules', updatedModules)
}

const saveLesson = () => {
  if (editingModuleIndex.value >= 0 && editingLessonIndex.value >= 0) {
    const updatedModules = [...safeModules.value]
    updatedModules[editingModuleIndex.value].lessons[editingLessonIndex.value] = {
      title: editingLesson.title,
      duration: editingLesson.duration
    }
    emit('update:modules', updatedModules)
  }
  showEditLessonModal.value = false
}
</script> 
