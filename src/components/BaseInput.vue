<script setup lang="ts">
import { computed, ref } from "vue";

let uid = 0;

const props = defineProps<{
  id?: string;
  label: string;
  modelValue: string;
  placeholder?: string;
  disabled?: boolean;
  type?: string;

  // 외부에서 내려주는 에러(서버/상위 폼 에러 등). 있으면 이게 우선.
  error?: string;

  // 내부 validation rules
  required?: boolean;
  minLength?: number;

  // 메시지 커스텀(옵션)
  requiredMessage?: string;
  minLengthMessage?: string;

  submitted?: boolean;
}>();

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

const generatedId = `base-input-${++uid}`;
const inputId = computed(() => props.id ?? generatedId);
const errorId = computed(() => `${inputId.value}-error`);

// blur 이후부터 에러를 노출하기 위한 상태
const touched = ref(false);

const getValidationError = (value: string): string | undefined => {
  const v = value ?? "";

  if (props.required && v.trim().length === 0) {
    return props.requiredMessage ?? "필수 입력입니다";
  }

  // minLength는 "값이 존재할 때"만 체크(원하면 비어있어도 체크로 바꿀 수 있음)
  if (props.minLength != null && v.length > 0 && v.length < props.minLength) {
    return (
      props.minLengthMessage ?? `최소 ${props.minLength}자 이상 입력해 주세요`
    );
  }

  return undefined;
};

const internalError = computed(() => getValidationError(props.modelValue));

// 외부 에러가 있으면 항상 그걸 보여줌. 없으면 touched 이후 내부 에러 노출.
const displayError = computed(() => {
  if (props.error) return props.error;
  const shouldShow = touched.value || props.submitted === true;
  if (!shouldShow) return undefined;
  return internalError.value;
});

const ariaInvalid = computed(() => (displayError.value ? "true" : undefined));
const ariaDescribedBy = computed(() =>
  displayError.value ? errorId.value : undefined,
);

const onInput = (e: Event) => {
  emit("update:modelValue", (e.target as HTMLInputElement).value);
  // touched 이후에는 입력할 때마다(실시간) 에러가 사라질 수 있게 자연스럽게 동작
};

const onBlur = () => {
  touched.value = true;
};
</script>

<template>
  <div>
    <label :for="inputId">{{ label }}</label>

    <input
      :id="inputId"
      :type="type ?? 'text'"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :aria-invalid="ariaInvalid"
      :aria-describedby="ariaDescribedBy"
      @input="onInput"
      @blur="onBlur"
    />

    <p v-if="displayError" :id="errorId" role="alert">
      {{ displayError }}
    </p>
  </div>
</template>
