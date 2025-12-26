<script setup lang="ts">
import { ref } from 'vue';
import big from 'big.js';
import { type ILocation, type IRecovery } from '../../../shared/models/recovery';

// Reactive data
const recovery = ref<IRecovery>({
  source: {
    friendlyName: '',
    longitude: 0,
    latitude: 0,
  },
  destination: {
    friendlyName: '',
    longitude: 0,
    latitude: 0,
  },
  regNumber: '',
  vehicleFuelType: '0',
  vehicleWeight: '0',
  price: '0',
  status: 'new',
  assignedDriverId: null,
});
const destinationText = ref('');
const error = ref('');
const success = ref('');
const locationLoading = ref(false);
const postcodeLoading = ref(false);
const priceLoading = ref(false);
const saveLoading = ref(false);

// Get user's location
async function getMyLocation() {
  if (!navigator.geolocation) {
    error.value = 'Geolocation is not supported by this browser.';
    return;
  }

  locationLoading.value = true;
  error.value = '';

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      let friendlyName = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      // Reverse geocode to get address
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
        );
        const data = await response.json();
        friendlyName = data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      } catch {}

      recovery.value.source = {
        friendlyName: friendlyName,
        latitude: lat,
        longitude: lng,
      };

      locationLoading.value = false;
    },
    () => {
      error.value = 'Unable to retrieve your location.';
      locationLoading.value = false;
    },
  );
}

// Find destination coordinates from postcode
async function findDestination() {
  if (!destinationText.value.trim()) {
    error.value = 'Please enter a postcode.';
    return;
  }

  postcodeLoading.value = true;
  error.value = '';

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(destinationText.value)}&countrycodes=gb&limit=1`,
    );
    const data = await response.json();
    const destination: ILocation = {
      friendlyName: '',
      latitude: 0,
      longitude: 0,
    };

    if (data.length > 0) {
      const result = data[0];
      destination.latitude = parseFloat(result.lat);
      destination.longitude = parseFloat(result.lon);
      destination.friendlyName = result.display_name;

      recovery.value.destination = destination;
    } else {
      error.value = 'Postcode not found.';
    }
  } catch {
    error.value = 'Error finding postcode.';
  }

  postcodeLoading.value = false;
}

// Calculate price
async function getPrice() {
  priceLoading.value = true;
  error.value = '';

  try {
    // Use OSRM for routing distance
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${recovery.value.source.longitude},${recovery.value.source.latitude};${recovery.value.destination.longitude},${recovery.value.destination.latitude}?overview=false`,
    );
    const data = await response.json();

    if (data.routes && data.routes.length > 0) {
      const distanceMeters = data.routes[0].distance;
      const distanceMiles = big(distanceMeters).div(1609.34).toFixed(2); // Convert meters to miles
      recovery.value.price = big(distanceMiles).times(2.5).toFixed(2); // £2.50 per mile
    } else {
      error.value = 'Unable to calculate route.';
    }
  } catch {
    error.value = 'Error calculating price.';
  }

  priceLoading.value = false;
}

// Save recovery to backend
async function saveRecovery() {
  saveLoading.value = true;
  error.value = '';
  success.value = '';

  try {
    const response = await fetch('/api/recoveries', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(recovery.value),
    });

    if (response.ok) {
      const result = await response.json();
      success.value =
        'Recovery request submitted successfully! Your reference ID is: ' + result.recovery._id;
    } else {
      const errorData = await response.json();
      error.value = errorData.error || 'Failed to save recovery.';
    }
  } catch {
    error.value = 'Error connecting to server.';
  }

  saveLoading.value = false;
}
</script>

<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-100 p-4">
    <div class="bg-white rounded-lg shadow-lg p-6 w-full max-w-md">
      <h1 class="text-2xl font-bold text-gray-800 mb-6 text-center">Client Recovery</h1>

      <!-- My Location -->
      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-2">My Location</label>
        <div class="flex">
          <input
            v-model="recovery.source.friendlyName"
            type="text"
            placeholder="Enter or detect your location"
            class="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            readonly
          />
          <button
            @click="getMyLocation"
            :disabled="locationLoading"
            class="px-4 py-2 bg-blue-500 text-white rounded-r-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {{ locationLoading ? 'Getting...' : 'Detect' }}
          </button>
        </div>
      </div>

      <!-- Destination Postcode -->
      <div class="mb-4">
        <label class="block text-sm font-medium text-gray-700 mb-2">Destination Postcode</label>
        <div class="flex">
          <input
            v-model="destinationText"
            type="text"
            placeholder="Enter postcode"
            class="flex-1 px-3 py-2 border border-gray-300 rounded-l-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            @click="findDestination"
            :disabled="postcodeLoading"
            class="px-4 py-2 bg-green-500 text-white rounded-r-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
          >
            {{ postcodeLoading ? 'Finding...' : 'Find' }}
          </button>
        </div>
      </div>

      <!-- Vehicle Registration Number -->
      <div class="mb-6">
        <label class="block text-sm font-medium text-gray-700 mb-2"
          >Vehicle Registration Number</label
        >
        <input
          v-model="recovery.regNumber"
          type="text"
          placeholder="Enter UK registration number"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <!-- Get A Price Button -->
      <button
        @click="getPrice"
        :disabled="!recovery.source.longitude || !recovery.destination.longitude || priceLoading"
        class="w-full px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
      >
        {{ priceLoading ? 'Calculating...' : 'Get A Price' }}
      </button>

      <!-- Price Display -->
      <div v-if="recovery.price !== '0'" class="mt-4 text-center">
        <p class="text-lg font-semibold text-gray-800">Estimated Price: £{{ recovery.price }}</p>
      </div>

      <!-- Confirm Recovery Button -->
      <button
        v-if="recovery.price !== '0'"
        @click="saveRecovery"
        :disabled="saveLoading"
        class="w-full mt-4 px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
      >
        {{ saveLoading ? 'Submitting...' : 'Confirm Recovery' }}
      </button>

      <!-- Success Message -->
      <div v-if="success" class="mt-4 text-center">
        <p class="text-green-600">{{ success }}</p>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="mt-4 text-center">
        <p class="text-red-500">{{ error }}</p>
      </div>
    </div>
  </div>
</template>
