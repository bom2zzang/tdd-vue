import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import BaseInput from "./BaseInput.vue";

describe("BaseInput", () => {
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
