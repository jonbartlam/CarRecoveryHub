<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <div class="mb-4">
      <h3 class="text-lg font-semibold text-gray-800 mb-2">Recovery Request</h3>
      <p class="text-sm text-gray-600">ID: {{ recovery._id }}</p>
    </div>

    <div class="space-y-2 mb-4">
      <div>
        <span class="font-medium text-gray-700">From:</span>
        <p class="text-sm text-gray-600">{{ recovery.source.what3words }}</p>
      </div>
      <div>
        <span class="font-medium text-gray-700">To:</span>
        <p class="text-sm text-gray-600">{{ recovery.destination.what3words }}</p>
      </div>
      <div>
        <span class="font-medium text-gray-700">Vehicle:</span>
        <p class="text-sm text-gray-600">{{ recovery.regNumber }}</p>
      </div>
      <div>
        <span class="font-medium text-gray-700">Price:</span>
        <p class="text-sm text-gray-600">£{{ recovery.price }}</p>
      </div>
    </div>

    <button
      class="w-full bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500"
    >
      Accept
    </button>
  </div>
</template>

<script setup lang="ts">
import type { IRecovery } from '../../../shared/models/recovery';

defineProps<{
  recovery: IRecovery;
}>();
</script>
