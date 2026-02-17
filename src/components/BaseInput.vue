<script setup lang="ts">
const props = defineProps<{
  label: string;
  modelValue: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();
</script>

<template>
  <div>
    <label>
      {{ label }}
      <input
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        @input="
          emit('update:modelValue', ($event.target as HTMLInputElement).value)
        "
      />
    </label>

    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>
