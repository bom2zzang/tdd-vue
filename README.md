# TDD Mini Practice (Vue 3 + Vitest + Vue Test Utils)

Vue 3 컴포넌트(`BaseInput`)를 대상으로 **TDD(Red → Green → Refactor)** 흐름을 연습한 미니 프로젝트입니다.
Testing Library 없이 **Vitest + Vue Test Utils**만 사용해 컴포넌트 단위 테스트와 입력 플로우(blur validation)를 구현했습니다.

---

## 1. 목표

- 기존 프로젝트에서는 테스트를 먼저 작성하는 방식(TDD)으로 개발해본 경험이 적어, **TDD 사고방식/프로세스/테스트 설계**를 짧은 사이클로 체득하기 위해 시작했습니다.

구현 대상: `BaseInput`

- 기본 렌더링/이벤트(v-model)
- 접근성(a11y) 개선(for/id, aria)
- 입력 검증(blur 이후 required/minLength 메시지 노출)

---

## 2. Tech Stack

- Vue 3 + TypeScript
- Vitest
- @vue/test-utils
- jsdom

---

## 3. TDD 개념 정리

### TDD란?

코드를 먼저 작성하는 대신, **원하는 동작(요구사항)을 테스트로 먼저 정의**하고  
그 테스트를 통과시키는 최소 구현을 만든 뒤, 리팩터링으로 품질을 올리는 개발 방식입니다.

### 핵심 사이클

1. **Red**: 실패하는 테스트 작성 (요구사항을 테스트로 명세화)
2. **Green**: 테스트를 통과시키는 최소 코드 작성
3. **Refactor**: 테스트가 보장하는 상태에서 구조 개선/중복 제거/접근성 강화

---

## 4. 진행 과정 (Red → Green → Refactor)

### 4.1 Red: 기본 요구사항을 테스트로 정의

- label이 렌더링되는지
- input 입력 시 `update:modelValue` emit 되는지
- error prop이 있으면 메시지가 보이는지
- disabled면 input이 비활성화되는지

### 4.2 Green: 최소 구현

- props 기반 렌더링
- `@input` 시 `emit('update:modelValue', value)` 구현
- `v-if="error"`로 메시지 노출
- `:disabled="disabled"` 적용

### 4.3 Refactor: 접근성(a11y) 개선

- `label for` ↔ `input id`로 명시적 연결
- 에러가 있을 때:
  - `aria-invalid="true"`
  - `aria-describedby="...-error"`
  - 에러 메시지에 `id` 부여 및 `role="alert"` 적용

### 4.4 Refactor 확장: 사용자 입력 플로우(blur validation)

- blur 이전에는 에러를 숨김 (UX)
- blur 이후(touched)부터 required/minLength 검증 메시지 노출
- 값이 유효해지면 에러/aria 속성 제거

---

## 5. 실행 방법

```bash
npm install
npm run test
# 또는
npm run test:run
```

## 6. 테스트 설계 포인트

- **구현 디테일보다 “컴포넌트 계약(Contract)” 중심으로 검증**
  - 렌더링 결과(라벨/에러 메시지)
  - 이벤트/emit(`update:modelValue`) 발생 여부와 payload
  - 접근성 속성(`for/id`, `aria-invalid`, `aria-describedby`)
  - 에러 노출 조건(blur 이후)

- **관심사 단위로 테스트를 그룹핑**
  - `basic`: 렌더링/emit/disabled 같은 핵심 동작
  - `a11y refactor`: 접근성 개선 사항
  - `validation(blur)`: 사용자 입력 플로우(blur 이후 검증)

- **Controlled 컴포넌트(v-model) 특성을 테스트에 반영**
  - `setValue()`는 emit만 발생시키고 `props.modelValue`는 자동 갱신되지 않음
  - blur validation처럼 `modelValue` 기반 로직은 테스트에서 `setProps` 등으로 “부모 갱신”을 재현해야 함

## 7. 트러블슈팅 기록

### 7.1 `defineConfig`에 `test`가 없다는 타입 에러

**원인**

- Vite config 타입이 Vitest 설정(`test`) 필드를 모르는 상태에서 발생

**해결**

- Vite 설정과 Vitest 설정을 분리해서 `vitest.config.ts`에 테스트 설정을 이동.
- 이후 Vitest는 해당 파일을 자동으로 인식해 `test` 옵션 타입 에러 없이 동작.

## 7.2 `poolOptions`에 빨간줄 (Vitest v4)

**원인**

- Vitest v4에서 `poolOptions`가 제거/변경되어 기존 설정이 타입 에러로 표시됨

**해결**

- `poolOptions`를 제거하고 필요 시 아래 옵션으로 대체
  - `maxWorkers`
  - `isolate`
  - `fileParallelism`
  - `pool` (`forks`, `threads` 등)

예시(직렬 실행에 가깝게):

```ts
test: {
  environment: "jsdom",
  globals: true,
  fileParallelism: false,
  maxWorkers: 1,
  isolate: false,
}
```

## 7.3 `at(-1)` 사용 시 TS 에러

에러 메시지 예:

> `'at' 속성이 ... 형식에 없습니다. lib 옵션을 es2022 이상으로...`

### 원인

- `Array.prototype.at()` 타입 정의가 TypeScript의 `lib` 설정에 포함되지 않아 발생

### 해결) 코드 우회(간단)

```ts
expect(wrapper.emitted("update:modelValue")?.slice(-1)[0]).toEqual(["a"]);
```

## 7.4 blur validation 테스트 실패(핵심 이슈)

### 현상

- `setValue("a")` 했는데도 에러가 사라지지 않음
- blur 후에도 `minLength` 에러가 뜨지 않음

### 원인

- `BaseInput`은 controlled 컴포넌트로 `props.modelValue`를 기준으로 validation이 동작한다.
- 테스트에서 `setValue()`는 **emit만 발생**시키고, `modelValue` prop은 자동 갱신되지 않는다.  
  → 실제 v-model 흐름(부모가 값을 갱신해 다시 내려줌)이 테스트에서 재현되지 않아 validation이 이전 값으로 판단된다.

### 해결) setProps로 v-model 갱신을 흉내

```ts
await wrapper.get("input").setValue("a");
await wrapper.setProps({ modelValue: "a" });

expect(wrapper.find('[role="alert"]').exists()).toBe(false);
```

## 8. 느낀점

- TDD는 “테스트를 많이 쓰는 것”이 아니라 **요구사항을 작은 단위로 쪼개고 테스트로 명세를 먼저 고정하는 사고방식**이라는 걸 체감했다.
- 프론트 컴포넌트는 구현이 자주 바뀌므로, DOM 구조에 과하게 의존하기보다  
  **사용자가 관찰 가능한 결과(emit/에러 노출/a11y 속성)** 중심으로 작성하는 편이 유지보수에 유리했다.
- 특히 controlled 컴포넌트(v-model)는 “emit만 확인”으로 끝나는 게 아니라,  
  **부모가 modelValue를 갱신해 내려주는 흐름까지 테스트에서 재현**해야 안정적이라는 점이 가장 큰 학습 포인트였다.
