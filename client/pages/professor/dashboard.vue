<template>
  <!-- Header Section -->
  <div class="bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border-b border-primary-200 dark:border-primary-800 py-8 md:py-10">
    <UContainer class="py-6 md:py-8">
      <div class="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div class="flex items-center space-x-4">
          <div class="w-16 h-16 bg-primary-100 dark:bg-primary-800 rounded-xl flex items-center justify-center">
            <UIcon name="i-heroicons-academic-cap" class="w-8 h-8 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h1 class="text-3xl md:text-4xl font-bold text-gray-900 dark:text-gray-100">Professor Dashboard</h1>
            <p class="text-gray-600 dark:text-gray-400 mt-2 text-lg">
              Manage your courses and track student enrollments
            </p>
          </div>
        </div>
        <div class="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <UButton 
            icon="i-heroicons-chart-pie" 
            color="blue" 
            variant="soft"
            size="lg"
            to="/professor/analytics"
            class="w-full sm:w-auto"
          >
            Analytics Overview
          </UButton>
        <UButton 
          icon="i-heroicons-plus" 
          color="primary" 
          size="lg"
          @click="openCreateCourseModal"
            class="w-full sm:w-auto"
        >
          Create New Course
        </UButton>
        </div>
      </div>
    </UContainer>
  </div>

  <UContainer class="py-8 md:py-12">
    <div class="space-y-8">
      <!-- Stats Cards -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div class="bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 rounded-xl p-6 border border-primary-200 dark:border-primary-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-primary-600 dark:text-primary-400 font-medium">Total Courses</p>
              <p class="text-3xl font-bold text-primary-900 dark:text-primary-100 mt-1">{{ courses?.length || 0 }}</p>
            </div>
            <div class="w-12 h-12 bg-primary-100 dark:bg-primary-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-academic-cap" class="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Students</p>
              <p class="text-3xl font-bold text-blue-900 dark:text-blue-100 mt-1">{{ totalStudents }}</p>
            </div>
            <div class="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-user-group" class="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div class="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/20 dark:to-amber-800/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-amber-600 dark:text-amber-400 font-medium">Languages Taught</p>
              <p class="text-3xl font-bold text-amber-900 dark:text-amber-100 mt-1">{{ uniqueLanguages?.length || 0 }}</p>
            </div>
            <div class="w-12 h-12 bg-amber-100 dark:bg-amber-800 rounded-lg flex items-center justify-center">
              <UIcon name="i-heroicons-language" class="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
        </div>
      </div>

      <!-- Course Management Section -->
      <div class="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div class="p-6 border-b border-gray-200 dark:border-gray-700">
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div class="flex items-center space-x-3">
              <div class="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <UIcon name="i-heroicons-rectangle-stack" class="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <h2 class="text-xl font-semibold text-gray-900 dark:text-gray-100">My Courses</h2>
                <p class="text-sm text-gray-600 dark:text-gray-400">Manage and track your course offerings</p>
              </div>
            </div>
            <div class="w-full sm:w-auto">
              <UInput
                v-model="searchQuery"
                placeholder="Search courses..."
                icon="i-heroicons-magnifying-glass"
                size="lg"
                class="w-full sm:w-80"
                @update:model-value="filterCourses"
              />
            </div>
          </div>
        </div>
        
        <div class="p-6">

          <!-- Loading state -->
          <div v-if="isLoading" class="py-16 flex justify-center">
            <div class="text-center">
              <UIcon name="i-heroicons-arrow-path" class="animate-spin h-12 w-12 text-primary-500 mx-auto mb-4" />
              <p class="text-gray-600 dark:text-gray-400">Loading your courses...</p>
            </div>
          </div>

          <!-- No courses state -->
          <div v-else-if="!filteredCourses || filteredCourses.length === 0" class="text-center py-16">
            <div class="w-24 h-24 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
              <UIcon name="i-heroicons-academic-cap" class="h-12 w-12 text-gray-400" />
            </div>
            <h3 class="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
              {{ searchQuery ? 'No courses found' : 'No courses yet' }}
            </h3>
            <p class="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-6">
              {{ searchQuery ? 'No courses match your search query. Try adjusting your search terms.' : 'Get started by creating your first course and begin sharing your knowledge with students!' }}
            </p>
            <UButton
              v-if="!searchQuery"
              color="primary"
              size="lg"
              icon="i-heroicons-plus"
              @click="openCreateCourseModal"
            >
              Create Your First Course
            </UButton>
            <UButton
              v-else
              color="gray"
              variant="soft"
              size="lg"
              icon="i-heroicons-x-mark"
              @click="searchQuery = ''"
            >
              Clear Search
            </UButton>
          </div>

        <!-- Course table - Hide on mobile, show cards instead -->
        <div v-if="filteredCourses && filteredCourses.length > 0" class="hidden sm:block">
          <UTable
            :rows="filteredCourses"
            :columns="columns"
            class="mt-4"
          >
            <template #language-data="{ row }">
              <UBadge color="gray">{{ getLanguageName(row.language) }}</UBadge>
            </template>

            <template #isActive-data="{ row }">
              <UBadge :color="row.isActive ? 'green' : 'red'">
                {{ row.isActive ? 'Active' : 'Inactive' }}
              </UBadge>
            </template>

            <template #studentsEnrolled-data="{ row }">
              <span>{{ row.studentsEnrolled?.length || 0 }} students</span>
            </template>

            <template #actions-data="{ row }">
              <div class="flex items-center gap-2">
                <UButton
                  color="gray"
                  variant="ghost"
                  icon="i-heroicons-pencil-square"
                  size="xs"
                  @click="editCourse(row)"
                />
                <UButton
                  color="gray"
                  variant="ghost"
                  icon="i-heroicons-eye"
                  size="xs"
                  :to="`/professor/courses/${row._id}`"
                />
                <UButton
                  color="red"
                  variant="ghost"
                  icon="i-heroicons-trash"
                  size="xs"
                  @click="confirmDelete(row)"
                />
              </div>
            </template>
          </UTable>
        </div>

        <!-- Mobile course cards -->
        <div v-if="filteredCourses && filteredCourses.length > 0" class="sm:hidden space-y-4">
            <div 
              v-for="course in filteredCourses" 
              :key="course._id" 
              class="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow duration-200"
              :class="course.isActive ? 'border-l-4 border-l-green-500' : 'border-l-4 border-l-red-500'"
            >
              <div class="flex justify-between items-start mb-4">
                <div class="flex-grow">
                  <h3 class="font-semibold text-lg text-gray-900 dark:text-gray-100 mb-2">{{ course.title }}</h3>
                  <p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">{{ course.description }}</p>
                </div>
                <UBadge :color="course.isActive ? 'green' : 'red'" size="sm" class="ml-3 flex-shrink-0">
                  {{ course.isActive ? 'Active' : 'Inactive' }}
                </UBadge>
              </div>
              
              <div class="grid grid-cols-2 gap-4 mb-4">
                <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                  <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Domain</p>
                  <p class="font-medium text-gray-900 dark:text-gray-100 truncate">{{ course.domain }}</p>
                </div>
                <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                  <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Language</p>
                  <UBadge color="gray" size="xs" class="mt-1">{{ getLanguageName(course.language) }}</UBadge>
                </div>
                <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                  <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Sessions</p>
                  <p class="font-medium text-gray-900 dark:text-gray-100">{{ course.sessions }}</p>
                </div>
                <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                  <p class="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide">Students</p>
                  <p class="font-medium text-gray-900 dark:text-gray-100">{{ course.studentsEnrolled?.length || 0 }}</p>
                </div>
              </div>
              
              <div class="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-700">
                <div class="flex items-center space-x-2">
                  <UButton
                    color="primary"
                    variant="soft"
                    icon="i-heroicons-pencil-square"
                    size="sm"
                    @click="editCourse(course)"
                  >
                    Edit
                  </UButton>
                  <UButton
                    color="gray"
                    variant="soft"
                    icon="i-heroicons-eye"
                    size="sm"
                    :to="`/professor/courses/${course._id}`"
                  >
                    View
                  </UButton>
                </div>
                <UButton
                  color="red"
                  variant="ghost"
                  icon="i-heroicons-trash"
                  size="sm"
                  @click="confirmDelete(course)"
                />
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div v-if="totalPages > 1" class="mt-8 flex justify-center">
            <UPagination
              v-model="currentPage"
              :page-count="totalPages"
              :total="filteredCourses?.length || 0"
              @update:model-value="handlePageChange"
            />
          </div>
        </div>
      </div>
    </div>
  </UContainer>

  <!-- Create/Edit Course Modal -->
  <UModal 
    v-model="showCourseModal" 
    :ui="{ 
      width: 'w-full max-w-7xl mx-2 sm:mx-4 lg:mx-8', 
      height: 'max-h-[95vh]',
      padding: 'p-0',
      margin: 'my-2 sm:my-4 lg:my-8'
    }"
    :prevent-close="false"
    fullscreen
  >
    <div class="bg-white dark:bg-gray-900 rounded-lg shadow-2xl flex flex-col h-full max-h-[95vh] w-full">
      <!-- Modal Header -->
      <div class="flex items-center justify-between bg-gradient-to-r from-primary-50 to-blue-50 dark:from-primary-900/20 dark:to-blue-900/20 border-b border-primary-200 dark:border-primary-800 py-6 px-6 lg:px-8 flex-shrink-0 rounded-t-lg">
        <div class="flex items-center space-x-4">
          <div class="w-12 h-12 bg-primary-100 dark:bg-primary-800 rounded-xl flex items-center justify-center">
            <UIcon name="i-heroicons-academic-cap" class="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h3 class="text-2xl font-bold text-gray-900 dark:text-gray-100">{{ isEditing ? 'Edit Course' : 'Create New Course' }}</h3>
            <p class="text-gray-600 dark:text-gray-400 mt-1">{{ isEditing ? 'Update your course details and content' : 'Build an amazing learning experience' }}</p>
          </div>
        </div>
        <UButton
          color="gray"
          variant="ghost"
          icon="i-heroicons-x-mark"
          size="xl"
          @click="showCourseModal = false"
          class="flex-shrink-0"
        />
      </div>
      
      <!-- Modal Content -->
      <div class="flex-1 overflow-y-auto custom-scrollbar">
        <div class="px-6 lg:px-8 py-8">
        <UForm :state="courseForm" class="space-y-10" @submit="submitCourseForm">
          <!-- Basic Information Section -->
          <div class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-8 lg:p-10 border border-gray-200 dark:border-gray-700">
            <div class="flex items-center space-x-4 mb-8">
              <div class="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                <UIcon name="i-heroicons-information-circle" class="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h4 class="text-xl font-bold text-gray-900 dark:text-gray-100">Basic Information</h4>
                <p class="text-gray-600 dark:text-gray-400 mt-1">Essential details about your course</p>
              </div>
            </div>
            
            <div class="space-y-8">
              <UFormGroup label="Course Title" name="title" class="space-y-4">
                <UInput 
                  v-model="courseForm.title" 
                  placeholder="Enter an engaging course title" 
                  size="xl" 
                  class="text-lg"
                />
              </UFormGroup>
              
              <UFormGroup label="Description" name="description" class="space-y-4">
                <UTextarea 
                  v-model="courseForm.description" 
                  placeholder="Describe what students will learn and achieve in this course. Be specific about learning outcomes and benefits." 
                  :rows="6" 
                  size="lg"
                />
              </UFormGroup>
              
              <UFormGroup label="Course Image" name="image" class="space-y-4">
                <CourseImageUpload v-model="courseForm.image" />
              </UFormGroup>
            </div>
          </div>
          
          <!-- Course Details Section -->
          <div class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-8 lg:p-10 border border-gray-200 dark:border-gray-700">
            <div class="flex items-center space-x-4 mb-8">
              <div class="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                <UIcon name="i-heroicons-cog-6-tooth" class="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h4 class="text-xl font-bold text-gray-900 dark:text-gray-100">Course Details</h4>
                <p class="text-gray-600 dark:text-gray-400 mt-1">Configure course settings and schedule</p>
              </div>
            </div>
            
            <div class="space-y-8">
              <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <UFormGroup label="Domain" name="domain" class="space-y-4">
                  <UInput 
                    v-model="courseForm.domain" 
                    placeholder="e.g. Web Development, Data Science, Machine Learning" 
                    size="lg"
                  />
                </UFormGroup>
                
                <UFormGroup label="Teaching Language" name="language" class="space-y-4">
                  <USelect
                    v-model="courseForm.language"
                    :options="languageOptions"
                    placeholder="Select teaching language"
                    size="lg"
                  />
                </UFormGroup>
              </div>

              <div class="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <UFormGroup label="Start Date" name="startDate" class="space-y-4">
                  <UInput v-model="courseForm.startDate" type="date" size="lg" />
                </UFormGroup>
                
                <UFormGroup label="End Date" name="endDate" class="space-y-4">
                  <UInput v-model="courseForm.endDate" type="date" size="lg" />
                </UFormGroup>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                <UFormGroup label="Total Sessions" name="sessions" class="space-y-4">
                  <UInput 
                    v-model="courseForm.sessions" 
                    type="number" 
                    min="1" 
                    placeholder="Number of classes" 
                    size="lg"
                  />
                </UFormGroup>
                
                <UFormGroup label="Available Slots" name="availableSlots" class="space-y-4">
                  <UInput 
                    v-model="courseForm.availableSlots" 
                    type="number" 
                    min="0" 
                    placeholder="Max students" 
                    size="lg"
                  />
                </UFormGroup>
                
                <UFormGroup label="Course Fee" name="cost" class="space-y-4">
                  <div class="flex items-center gap-4">
                    <UInput 
                      v-model="courseForm.cost" 
                      type="number" 
                      min="0" 
                      class="flex-grow" 
                      placeholder="0" 
                      size="lg"
                    />
                    <USelect
                      v-model="courseForm.priceUnit"
                      :options="[
                        { label: 'RON', value: 'RON' },
                        { label: 'EUR', value: 'EUR' },
                        { label: 'USD', value: 'USD' }
                      ]"
                      class="w-28 flex-shrink-0"
                      size="lg"
                    />
                  </div>
                </UFormGroup>
              </div>
            </div>
          </div>
          
          <!-- Course Status Section (only for editing) -->
          <div v-if="isEditing" class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-8 lg:p-10 border border-gray-200 dark:border-gray-700">
            <div class="flex items-center space-x-4 mb-8">
              <div class="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
                <UIcon name="i-heroicons-eye" class="w-6 h-6 text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h4 class="text-xl font-bold text-gray-900 dark:text-gray-100">Course Status</h4>
                <p class="text-gray-600 dark:text-gray-400 mt-1">Control course visibility and availability</p>
              </div>
            </div>
            
            <UFormGroup label="Course Visibility" name="isActive" class="space-y-4">
              <div class="flex items-center gap-6 p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <UToggle v-model="courseForm.isActive" size="lg" />
                <div>
                  <span class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {{ courseForm.isActive ? 'Course is Active' : 'Course is Inactive' }}
                  </span>
                  <p class="text-gray-600 dark:text-gray-400 mt-1">
                    {{ courseForm.isActive ? 'Students can enroll and view this course' : 'Course is hidden from students' }}
                  </p>
                </div>
              </div>
            </UFormGroup>
          </div>
          
          <!-- Course Content Section -->
          <div class="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-8 lg:p-10 border border-gray-200 dark:border-gray-700">
            <div class="flex items-center space-x-4 mb-8">
              <div class="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                <UIcon name="i-heroicons-book-open" class="w-6 h-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h4 class="text-xl font-bold text-gray-900 dark:text-gray-100">Course Content</h4>
                <p class="text-gray-600 dark:text-gray-400 mt-1">Structure your course with modules and lessons</p>
              </div>
            </div>
            
            <div class="bg-white dark:bg-gray-800 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 space-y-8">
              <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div>
                  <h5 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Modules & Lessons</h5>
                  <p class="text-gray-600 dark:text-gray-400 mt-1">Organize your course content into structured modules with individual lessons</p>
                </div>
                <UButton 
                  color="primary" 
                  icon="i-heroicons-plus" 
                  size="lg"
                  @click="addModule"
                  class="w-full lg:w-auto"
                >
                  Add New Module
                </UButton>
              </div>
              
              <div v-if="!courseForm.modules || courseForm.modules.length === 0" class="text-center py-16">
                <div class="w-24 h-24 mx-auto mb-6 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                  <UIcon name="i-heroicons-book-open" class="w-12 h-12 text-gray-400" />
                </div>
                <h5 class="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">No Course Content Yet</h5>
                <p class="text-gray-600 dark:text-gray-400 max-w-md mx-auto mb-6">Start building your course by adding modules and lessons to create an engaging learning experience for your students.</p>
                <UButton 
                  color="primary" 
                  icon="i-heroicons-plus" 
                  size="lg"
                  @click="addModule"
                >
                  Create First Module
                </UButton>
              </div>
              
              <div v-for="(module, moduleIndex) in courseForm.modules || []" :key="moduleIndex" class="bg-gray-50 dark:bg-gray-700/30 rounded-2xl p-8 border border-gray-200 dark:border-gray-600 space-y-8">
                <!-- Module Header -->
                <div class="flex flex-col xl:flex-row items-start xl:items-center gap-6">
                  <div class="flex items-center gap-6 flex-grow">
                    <div class="w-14 h-14 bg-primary-100 dark:bg-primary-800 rounded-xl flex items-center justify-center flex-shrink-0">
                      <UIcon name="i-heroicons-folder" class="w-7 h-7 text-primary-600 dark:text-primary-400" />
                    </div>
                    <div class="flex-grow">
                      <label class="block text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">Module {{ moduleIndex + 1 }} Title</label>
                      <UInput 
                        v-model="module.title" 
                        placeholder="Enter a descriptive module title" 
                        size="xl" 
                        class="w-full text-lg"
                      />
                    </div>
                  </div>
                  <UButton 
                    color="red" 
                    variant="soft" 
                    icon="i-heroicons-trash" 
                    size="lg"
                    @click="removeModule(moduleIndex)"
                    class="w-full xl:w-auto"
                  >
                    Remove Module
                  </UButton>
                </div>
                
                <!-- Lessons Section -->
                <div class="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 space-y-6">
                  <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div class="flex items-center gap-4">
                      <div class="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center">
                        <UIcon name="i-heroicons-play-circle" class="w-5 h-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <h5 class="text-lg font-semibold text-gray-900 dark:text-gray-100">Lessons</h5>
                        <p class="text-sm text-gray-600 dark:text-gray-400">Individual lessons within this module</p>
                      </div>
                    </div>
                    <UButton 
                      color="primary" 
                      icon="i-heroicons-plus" 
                      size="lg"
                      @click="addLesson(moduleIndex)"
                      class="w-full lg:w-auto"
                    >
                      Add Lesson
                    </UButton>
                  </div>
                  
                  <div v-if="!module.lessons || module.lessons.length === 0" class="text-center py-12">
                    <div class="w-20 h-20 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                      <UIcon name="i-heroicons-document" class="w-10 h-10 text-gray-400" />
                    </div>
                    <h6 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No lessons yet</h6>
                    <p class="text-gray-600 dark:text-gray-400 mb-4">Add lessons to structure your module content</p>
                    <UButton 
                      color="primary" 
                      variant="soft"
                      icon="i-heroicons-plus" 
                      @click="addLesson(moduleIndex)"
                    >
                      Add First Lesson
                    </UButton>
                  </div>
                  
                  <div v-else class="space-y-4">
                    <div v-for="(lesson, lessonIndex) in module.lessons || []" :key="lessonIndex" class="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                      <div class="flex flex-col xl:flex-row items-start xl:items-center gap-6">
                        <div class="flex items-center gap-4 flex-shrink-0">
                          <div class="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                            <span class="text-sm font-semibold text-blue-600 dark:text-blue-400">{{ lessonIndex + 1 }}</span>
                          </div>
                          <span class="text-lg font-medium text-gray-900 dark:text-gray-100">Lesson {{ lessonIndex + 1 }}</span>
                        </div>
                        <div class="flex-grow w-full xl:w-auto">
                          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div>
                              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Lesson Title</label>
                              <UInput 
                                v-model="lesson.title" 
                                placeholder="Enter lesson title" 
                                size="lg"
                              />
                            </div>
                            <div>
                              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Duration</label>
                              <UInput 
                                v-model="lesson.duration" 
                                placeholder="e.g. 1h 30min" 
                                size="lg"
                              />
                            </div>
                          </div>
                        </div>
                        <UButton 
                          color="red" 
                          variant="soft" 
                          icon="i-heroicons-trash" 
                          size="lg"
                          @click="removeLesson(moduleIndex, lessonIndex)"
                          class="w-full xl:w-auto"
                        >
                          Remove
                        </UButton>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
        </UForm>
        </div>
      </div>
      
      <!-- Action buttons at the bottom -->
      <div class="flex flex-col sm:flex-row justify-end gap-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 px-6 lg:px-8 py-6 flex-shrink-0 rounded-b-lg">
        <UButton
          type="button"
          color="gray"
          variant="soft"
          size="xl"
          @click="showCourseModal = false"
          class="w-full sm:w-auto order-2 sm:order-1"
        >
          Cancel
        </UButton>
        <UButton
          type="submit"
          color="primary"
          size="xl"
          :loading="isSubmittingCourse"
          class="w-full sm:w-auto order-1 sm:order-2"
          icon="i-heroicons-check"
          @click="submitCourseForm"
        >
          {{ isEditing ? 'Update Course' : 'Create Course' }}
        </UButton>
      </div>
    </div>
  </UModal>

  <!-- Delete Confirmation Modal -->
  <UModal v-model="showDeleteModal">
    <UCard class="max-w-lg mx-auto w-full">
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-xl font-bold text-gray-900 dark:text-gray-100">Confirm Deletion</h3>
          <UButton
            color="gray"
            variant="ghost"
            icon="i-heroicons-x-mark"
            size="lg"
            @click="showDeleteModal = false"
          />
        </div>
      </template>
      
      <div class="py-6">
        <div class="flex items-center justify-center mb-6 text-red-500">
          <UIcon name="i-heroicons-exclamation-triangle" class="w-16 h-16" />
        </div>
        <p class="text-center text-lg text-gray-900 dark:text-gray-100">
          Are you sure you want to delete <strong>{{ courseToDelete?.title }}</strong>?
        </p>
        <p class="text-gray-600 dark:text-gray-400 mt-3 text-center">
          This action cannot be undone and will remove all course content and enrollments.
        </p>
      </div>
      
      <template #footer>
        <div class="flex flex-col sm:flex-row justify-end gap-3">
          <UButton
            color="gray"
            variant="soft"
            size="lg"
            class="w-full sm:w-auto order-2 sm:order-1"
            @click="showDeleteModal = false"
          >
            Cancel
          </UButton>
          <UButton
            color="red"
            size="lg"
            :loading="isDeletingCourse"
            class="w-full sm:w-auto order-1 sm:order-2"
            @click="deleteCourse"
          >
            Delete Course
          </UButton>
        </div>
      </template>
    </UCard>
  </UModal>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: ['professor']
});

import { ref, computed, onMounted, reactive, watch } from 'vue'
import { useCourses } from '~/composables/useCourses'
import { useAuth } from '~/composables/useAuth'
import { useNotification } from '~/composables/useNotification'
import { getLanguageName, getLanguageOptions } from '~/utils/language'
import type { Course, Module, Lesson } from '~/types/models'
import CourseImageUpload from '~/components/courses/CourseImageUpload.vue'

const { user, checkAuth } = useAuth()
const { showSuccess, showError } = useNotification()

const currentPage = ref(1)
const itemsPerPage = ref(10)
const totalPages = computed(() => {
  if (!filteredCourses.value || filteredCourses.value.length === 0) return 1;
  return Math.ceil(filteredCourses.value.length / itemsPerPage.value) || 1
})

const searchQuery = ref('')
const filteredCourses = ref<Course[]>([])

const columns = [
  { key: 'title', label: 'Title' },
  { key: 'domain', label: 'Domain' },
  { key: 'language', label: 'Language' },
  { key: 'sessions', label: 'Sessions' },
  { key: 'isActive', label: 'Status' },
  { key: 'studentsEnrolled', label: 'Enrolled' },
  { key: 'actions', label: 'Actions' }
]

const showCourseModal = ref(false)
const isEditing = ref(false)
const courseForm = reactive<{
  title: string;
  description: string;
  domain: string;
  language: string;
  startDate: string;
  endDate: string;
  sessions: number;
  availableSlots: number;
  cost: number;
  priceUnit: string;
  isActive?: boolean;
  modules: Module[];
  image?: string;
}>({
  title: '',
  description: '',
  domain: '',
  language: 'en',
  startDate: '',
  endDate: '',
  sessions: 10,
  availableSlots: 20,
  cost: 0,
  priceUnit: 'RON',
  modules: [],
  image: ''
})

const showDeleteModal = ref(false)
const courseToDelete = ref<Course | null>(null)

const languageOptions = getLanguageOptions()

const { 
  professorCourses: courses, 
  isLoadingProfessorCourses: isLoading,
  createCourse, 
  updateCourse, 
  deleteCourse: deleteCourseAction,
  isCreating: isSubmittingCourse,
  isDeleting: isDeletingCourse,
  refetchProfessorCourses
} = useCourses()

const uniqueLanguages = computed(() => {
  const languages = new Set<string>()
  if (courses.value) {
    courses.value.forEach((course: Course) => {
      if (course && course.language) {
        languages.add(course.language)
      }
    })
  }
  return Array.from(languages)
})

const totalStudents = computed(() => {
  if (!courses.value) return 0
  
  return courses.value.reduce((total: number, course: Course) => {
    if (!course || !course.studentsEnrolled) return total;
    return total + (course.studentsEnrolled.length || 0)
  }, 0)
})

onMounted(async () => {
  try {
    checkAuth()
    
    await refetchProfessorCourses()
    
    if (courses.value) {
      filteredCourses.value = [...courses.value]
    } else {
      filteredCourses.value = []
    }
  } catch (error) {
    console.error('Error initializing dashboard:', error);
    filteredCourses.value = [];
  }
})

watch(courses, (newCourses) => {
  if (newCourses) {
    filterCourses()
  } else {
    filteredCourses.value = []
  }
}, { immediate: true })

function filterCourses() {
  if (!courses.value) {
    filteredCourses.value = []
    return
  }
  
  if (!searchQuery.value.trim()) {
    filteredCourses.value = [...courses.value]
    return
  }
  
  const query = searchQuery.value.toLowerCase().trim()
  filteredCourses.value = courses.value.filter((course: Course) => 
    course.title?.toLowerCase().includes(query) ||
    course.description?.toLowerCase().includes(query) ||
    course.domain?.toLowerCase().includes(query)
  )
}

function handlePageChange(page: number) {
  currentPage.value = page
}

function openCreateCourseModal() {
  Object.assign(courseForm, {
    title: '',
    description: '',
    domain: '',
    language: 'en',
    startDate: '',
    endDate: '',
    sessions: 10,
    availableSlots: 20,
    cost: 0,
    priceUnit: 'RON',
    modules: [],
    image: ''
  })
  
  isEditing.value = false
  showCourseModal.value = true
}

function editCourse(course: Course) {
  if (!course) return;
  
  Object.assign(courseForm, {
    title: course.title || '',
    description: course.description || '',
    domain: course.domain || '',
    language: course.language || 'en',
    startDate: course.startDate ? new Date(course.startDate).toISOString().split('T')[0] : '',
    endDate: course.endDate ? new Date(course.endDate).toISOString().split('T')[0] : '',
    sessions: course.sessions || 10,
    availableSlots: course.availableSlots || 20,
    cost: course.cost || 0,
    priceUnit: course.priceUnit || 'RON',
    isActive: course.isActive ?? true,
    modules: course.modules ? JSON.parse(JSON.stringify(course.modules)) : [],
    image: course.image || ''
  })
  
  isEditing.value = true
  courseToEdit.value = course
  showCourseModal.value = true
}

const courseToEdit = ref<Course | null>(null)

async function submitCourseForm() {
  try {
    if (!courseForm.title.trim()) {
      showError('Course title is required')
      return
    }
    
    if (!courseForm.description.trim()) {
      showError('Course description is required')
      return
    }

    const cleanModules = courseForm.modules
      .filter(module => module.title.trim() !== '')
      .map(module => ({
        ...module,
        lessons: module.lessons.filter(lesson => lesson.title.trim() !== '' && lesson.duration.trim() !== '')
      }))
      .filter(module => module.lessons.length > 0)

    const courseData = {
      ...courseForm,
      modules: cleanModules
    }

    if (isEditing.value && courseToEdit.value) {
      await updateCourse({ 
        id: courseToEdit.value._id, 
        courseData
      })
      showSuccess('Course updated successfully!')
    } else {
      const { isActive, ...createCourseData } = courseData;
      await createCourse(createCourseData)
      showSuccess('Course created successfully!')
    }
    
    showCourseModal.value = false
    await refetchProfessorCourses()
  } catch (error: any) {
    console.error('Error saving course:', error);
    showError(error?.message || 'Failed to save course. Please try again.')
  }
}

function confirmDelete(course: Course) {
  if (!course) return;
  courseToDelete.value = course
  showDeleteModal.value = true
}

async function deleteCourse() {
  if (!courseToDelete.value) return
  
  try {
    await deleteCourseAction(courseToDelete.value._id)
    showSuccess('Course deleted successfully!')
    showDeleteModal.value = false
    await refetchProfessorCourses()
  } catch (error: any) {
    console.error('Error deleting course:', error);
    showError(error?.message || 'Failed to delete course. Please try again.')
  }
}

function addModule() {
  if (!courseForm.modules) {
    courseForm.modules = [];
  }
  courseForm.modules.push({
    title: '',
    lessons: []
  })
}

function removeModule(moduleIndex: number) {
  if (!courseForm.modules) return;
  courseForm.modules.splice(moduleIndex, 1)
}

function addLesson(moduleIndex: number) {
  if (!courseForm.modules || !courseForm.modules[moduleIndex]) return;
  
  if (!courseForm.modules[moduleIndex].lessons) {
    courseForm.modules[moduleIndex].lessons = [];
  }
  
  courseForm.modules[moduleIndex].lessons.push({
    title: '',
    duration: ''
  })
}

function removeLesson(moduleIndex: number, lessonIndex: number) {
  if (!courseForm.modules || !courseForm.modules[moduleIndex] || !courseForm.modules[moduleIndex].lessons) return;
  courseForm.modules[moduleIndex].lessons.splice(lessonIndex, 1)
}
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background-color: rgba(0, 0, 0, 0.05);
  border-radius: 8px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: rgba(0, 0, 0, 0.3);
}

/* For Firefox */
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(0, 0, 0, 0.2) rgba(0, 0, 0, 0.05);
}

/* Modal responsive styling */
:deep(.modal) {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

@media (max-width: 768px) {
  :deep(.modal) {
    padding: 0.5rem;
    align-items: flex-start;
    padding-top: 2rem;
  }
}

@media (max-width: 640px) {
  :deep(.modal) {
    padding: 0.25rem;
    padding-top: 1rem;
  }
}

/* Ensure form inputs are properly sized */
:deep(.form-group) {
  margin-bottom: 1.5rem;
}

:deep(.form-group label) {
  font-weight: 600;
  margin-bottom: 0.5rem;
  display: block;
}
</style> 
