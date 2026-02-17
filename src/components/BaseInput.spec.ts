import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import BaseInput from "./BaseInput.vue";

describe("BaseInput", () => {
  describe("basic", () => {
    it("label을 렌더링한다", () => {
      const wrapper = mount(BaseInput, {
        props: { label: "이메일", modelValue: "" },
      });
      expect(wrapper.get("label").text()).toContain("이메일");
    });

    it("입력하면 update:modelValue를 emit한다 (v-model)", async () => {
      const wrapper = mount(BaseInput, {
        props: { label: "이메일", modelValue: "" },
      });

      await wrapper.get("input").setValue("a");

      expect(wrapper.emitted("update:modelValue")).toBeTruthy();
      expect(wrapper.emitted("update:modelValue")?.slice(-1)[0]).toEqual(["a"]);
    });

    it("error가 있으면 에러 메시지를 보여준다", () => {
      const wrapper = mount(BaseInput, {
        props: { label: "이메일", modelValue: "", error: "필수 값입니다" },
      });

      expect(wrapper.get('[role="alert"]').text()).toBe("필수 값입니다");
    });

    it("disabled면 input이 비활성화된다", () => {
      const wrapper = mount(BaseInput, {
        props: { label: "이메일", modelValue: "", disabled: true },
      });

      expect(wrapper.get("input").attributes()).toHaveProperty("disabled");
    });
  });

  describe("BaseInput - a11y refactor", () => {
    it("label의 for와 input의 id가 연결된다", () => {
      const wrapper = mount(BaseInput, {
        props: { id: "email", label: "이메일", modelValue: "" },
      });

      expect(wrapper.get("label").attributes("for")).toBe("email");
      expect(wrapper.get("input").attributes("id")).toBe("email");
    });

    it("error가 있으면 input에 aria-invalid / aria-describedby가 설정되고, error 엘리먼트 id가 생성된다", () => {
      const wrapper = mount(BaseInput, {
        props: {
          id: "email",
          label: "이메일",
          modelValue: "",
          error: "필수 값입니다",
        },
      });

      const inputAttrs = wrapper.get("input").attributes();
      expect(inputAttrs["aria-invalid"]).toBe("true");
      expect(inputAttrs["aria-describedby"]).toBe("email-error");

      const alert = wrapper.get('[role="alert"]');
      expect(alert.attributes("id")).toBe("email-error");
      expect(alert.text()).toBe("필수 값입니다");
    });

    it("error가 없으면 aria-invalid/aria-describedby가 없어야 한다", () => {
      const wrapper = mount(BaseInput, {
        props: { id: "email", label: "이메일", modelValue: "" },
      });

      const inputAttrs = wrapper.get("input").attributes();
      expect(inputAttrs["aria-invalid"]).toBeUndefined();
      expect(inputAttrs["aria-describedby"]).toBeUndefined();
    });
  });

  describe("validation (blur)", () => {
    it("required=true면 초기에는 에러가 보이지 않고, blur 후 에러가 보인다", async () => {
      const wrapper = mount(BaseInput, {
        props: { id: "email", label: "이메일", modelValue: "", required: true },
      });

      expect(wrapper.find('[role="alert"]').exists()).toBe(false);

      await wrapper.get("input").trigger("blur");
      expect(wrapper.get('[role="alert"]').text()).toBe("필수 입력입니다");
      expect(wrapper.get("input").attributes("aria-invalid")).toBe("true");
      expect(wrapper.get("input").attributes("aria-describedby")).toBe(
        "email-error",
      );
    });

    it("blur 이후엔 입력값이 유효해지면 에러가 사라진다", async () => {
      const wrapper = mount(BaseInput, {
        props: { id: "email", label: "이메일", modelValue: "", required: true },
      });

      await wrapper.get("input").trigger("blur");
      expect(wrapper.find('[role="alert"]').exists()).toBe(true);

      await wrapper.get("input").setValue("a");
      // ✅ 부모가 v-model로 값을 내려주는 것처럼 흉내
      await wrapper.setProps({ modelValue: "a" });

      expect(wrapper.find('[role="alert"]').exists()).toBe(false);

      const attrs = wrapper.get("input").attributes();
      expect(attrs["aria-invalid"]).toBeUndefined();
      expect(attrs["aria-describedby"]).toBeUndefined();
    });

    it("minLength가 있으면 blur 후 길이가 부족할 때 메시지를 보여준다", async () => {
      const wrapper = mount(BaseInput, {
        props: { id: "pw", label: "비밀번호", modelValue: "", minLength: 3 },
      });

      await wrapper.get("input").setValue("ab");
      await wrapper.setProps({ modelValue: "ab" }); // ✅ 중요

      expect(wrapper.find('[role="alert"]').exists()).toBe(false);

      await wrapper.get("input").trigger("blur");
      expect(wrapper.get('[role="alert"]').text()).toBe(
        "최소 3자 이상 입력해 주세요",
      );

      await wrapper.get("input").setValue("abc");
      await wrapper.setProps({ modelValue: "abc" }); // ✅ 중요

      expect(wrapper.find('[role="alert"]').exists()).toBe(false);
    });
  });
});
