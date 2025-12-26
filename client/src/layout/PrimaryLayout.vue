<template>
  <div class="min-h-screen flex flex-col">
    <!-- Navigation Bar -->
    <nav class="bg-blue-600 text-white p-4 sticky top-0 z-50 flex-shrink-0">
      <div class="container mx-auto flex justify-between items-center">
        <h1 class="text-xl font-bold">Car Recovery Hub</h1>
        <ul class="flex space-x-4">
          <li>
            <router-link to="/" class="hover:underline">Home</router-link>
          </li>
          <li>
            <router-link to="/client-recovery" class="hover:underline">Begin Recovery</router-link>
          </li>
          <li>
            <router-link to="/driver-dashboard" class="hover:underline"
              >Driver Dashboard</router-link
            >
          </li>
        </ul>
      </div>
    </nav>

    <!-- Main Content -->
    <main class="flex-1 overflow-auto">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
// Layout component with navigation
</script>
