import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import SignupForm from "./SignupForm.vue";

describe("SignupForm", () => {
  it("초기에는 에러가 보이지 않는다", () => {
    const wrapper = mount(SignupForm);
    expect(wrapper.findAll('[role="alert"]').length).toBe(0);
  });

  it("submit을 누르면 전체 필드 에러가 표시된다(blur 안 해도)", async () => {
    const wrapper = mount(SignupForm);

    await wrapper.get("form").trigger("submit");

    const alerts = wrapper.findAll('[role="alert"]').map((a) => a.text());
    expect(alerts).toContain("필수 입력입니다"); // 이메일 required
    expect(alerts).toContain("필수 입력입니다"); // 비밀번호 required (같은 문구)
    expect(wrapper.emitted("submit")).toBeFalsy();
  });

  it("비밀번호가 짧으면 submit 후 minLength 에러가 뜬다", async () => {
    const wrapper = mount(SignupForm);

    await wrapper.get("#email").setValue("a@a.com");
    await wrapper.get("#pw").setValue("ab"); // 2자

    await wrapper.get("form").trigger("submit");

    // 비밀번호는 required 통과했으니 minLength로 간다
    expect(wrapper.findAll('[role="alert"]').map((a) => a.text())).toContain(
      "최소 3자 이상 입력해 주세요",
    );

    expect(wrapper.emitted("submit")).toBeFalsy();
  });

  it("유효한 값이면 submit 이벤트가 발생한다", async () => {
    const wrapper = mount(SignupForm);

    await wrapper.get("#email").setValue("a@a.com");
    await wrapper.get("#pw").setValue("abc");

    await wrapper.get("form").trigger("submit");

    expect(wrapper.emitted("submit")).toBeTruthy();
    expect(wrapper.emitted("submit")?.[0]).toEqual([
      { email: "a@a.com", password: "abc" },
    ]);

    // 제출 성공 케이스에서는 에러가 없어야 함
    expect(wrapper.findAll('[role="alert"]').length).toBe(0);
  });
});
