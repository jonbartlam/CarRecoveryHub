<script setup lang="ts">
import { ref, onMounted } from 'vue';
import DriverRecoveryCard from '../components/DriverRecoveryCard.vue';
import { type IRecovery } from '../../../shared/models/recovery.js';

const recoveries = ref<IRecovery[]>([]);
const loading = ref(true);
const error = ref('');

const fetchRecoveries = async () => {
  try {
    loading.value = true;
    error.value = '';

    const response = await fetch('/api/recoveries/unassigned');
    if (!response.ok) {
      throw new Error('Failed to fetch recoveries');
    }

    const unassignedRecoveries = await response.json();
    // Filter for 'new' status recoveries
    recoveries.value = unassignedRecoveries;
  } catch (err) {
    error.value = 'Failed to load recoveries. Please try again.';
    console.error('Error fetching recoveries:', err);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchRecoveries();
});
</script>

<template>
  <div class="min-h-screen bg-gray-100 p-4">
    <div class="container mx-auto">
      <h1 class="text-3xl font-bold text-gray-800 mb-8">Driver Dashboard</h1>

      <div v-if="loading" class="text-center py-8">
        <p class="text-lg text-gray-600">Loading recoveries...</p>
      </div>

      <div v-else-if="error" class="text-center py-8">
        <p class="text-red-500">{{ error }}</p>
      </div>

      <div v-else-if="recoveries.length === 0" class="text-center py-8">
        <p class="text-lg text-gray-600">No new recoveries available.</p>
      </div>

      <div v-else class="flex justify-center">
        <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-7xl">
          <DriverRecoveryCard
            v-for="recovery in recoveries"
            :key="recovery._id"
            :recovery="recovery"
          />
        </div>
      </div>
    </div>
  </div>
</template>
