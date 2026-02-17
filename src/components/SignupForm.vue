<script setup lang="ts">
import { computed, ref } from "vue";
import BaseInput from "./BaseInput.vue";

const email = ref("");
const password = ref("");
const submitted = ref(false);

const emit = defineEmits<{
  (e: "submit", payload: { email: string; password: string }): void;
}>();

// 폼이 "제출 가능한지" 판단은 폼에서 하는 게 보통 더 명확해.
// (Input의 내부 validation은 '표시' 역할, Form은 '제출 가능 여부'를 책임)
const emailValid = computed(() => email.value.trim().length > 0);
const passwordValid = computed(() => {
  const v = password.value;
  return v.trim().length > 0 && v.length >= 3;
});

const canSubmit = computed(() => emailValid.value && passwordValid.value);

const onSubmit = () => {
  submitted.value = true;
  if (!canSubmit.value) return;
  emit("submit", { email: email.value, password: password.value });
};
</script>

<template>
  <form @submit.prevent="onSubmit">
    <BaseInput
      id="email"
      label="이메일"
      v-model="email"
      required
      :submitted="submitted"
    />

    <BaseInput
      id="pw"
      label="비밀번호"
      v-model="password"
      required
      :minLength="3"
      :submitted="submitted"
    />

    <button type="submit">가입</button>
  </form>
</template>
