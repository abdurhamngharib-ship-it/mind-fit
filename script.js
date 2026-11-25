/**
 * MindFit - JavaScript
 * هذا الملف مسؤول عن التنقل بين الصفحات والتعامل مع نماذج الدخول
 * والرسائل القصيرة التي تظهر للمستخدم.
 *
 * ملاحظة: تسجيل الدخول هنا تجريبي باستخدام localStorage،
 * ولا يُعد بديلاً عن خادم وقاعدة بيانات ونظام مصادقة آمن.
 */

"use strict";

/* أسماء الصفحات الرئيسية داخل الموقع. */
const PAGE_IDS = ["home", "signup", "login", "dashboard"];

/* مفاتيح حفظ بيانات المستخدم التجريبية في المتصفح. */
const ACCOUNT_STORAGE_KEY = "mindfit_demo_account";
const SESSION_STORAGE_KEY = "mindfit_current_user";

/**
 * إظهار رسالة صغيرة أسفل الشاشة.
 * @param {string} message - نص الرسالة.
 */
function toast(message) {
    const toastElement = document.getElementById("toast");

    if (!toastElement) {
        return;
    }

    toastElement.textContent = message;
    toastElement.classList.remove("hide");

    window.clearTimeout(toastElement.hideTimer);
    toastElement.hideTimer = window.setTimeout(() => {
        toastElement.classList.add("hide");
    }, 3000);
}

/**
 * الانتقال إلى صفحة من صفحات الموقع وإخفاء باقي الصفحات.
 * @param {string} pageId - معرّف الصفحة المطلوب عرضها.
 */
function show(pageId) {
    if (!PAGE_IDS.includes(pageId)) {
        console.warn(`الصفحة غير موجودة: ${pageId}`);
        return;
    }

    PAGE_IDS.forEach((id) => {
        const page = document.getElementById(id);

        if (page) {
            page.classList.toggle("hide", id !== pageId);
        }
    });

    window.scrollTo({ top: 0, behavior: "smooth" });

    if (pageId === "dashboard") {
        updateUserInformation();
    }
}

/**
 * قراءة بيانات الحساب التجريبي المحفوظة.
 * @returns {{name: string, email: string}|null}
 */
function getSavedAccount() {
    try {
        const account = localStorage.getItem(ACCOUNT_STORAGE_KEY);
        return account ? JSON.parse(account) : null;
    } catch (error) {
        console.error("تعذر قراءة بيانات الحساب:", error);
        return null;
    }
}

/**
 * تحديث اسم المستخدم في لوحة التحكم.
 */
function updateUserInformation() {
    let currentUser = null;

    try {
        currentUser = JSON.parse(
            sessionStorage.getItem(SESSION_STORAGE_KEY) || "null"
        );
    } catch (error) {
        console.error("تعذر قراءة بيانات الجلسة:", error);
    }

    if (!currentUser) {
        return;
    }

    const nameElement = document.querySelector("[data-user-name]");
    const avatarElement = document.querySelector("#dashboard .dashhead .avatar");

    if (nameElement) {
        nameElement.textContent = currentUser.name;
    }

    if (avatarElement) {
        avatarElement.textContent = currentUser.name.trim().charAt(0) || "م";
    }
}

/**
 * إنشاء حساب تجريبي جديد.
 * لا يتم حفظ كلمة المرور؛ يتم حفظ الاسم والبريد فقط لأغراض العرض.
 * @param {SubmitEvent} event
 */
function signup(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const inputs = form.querySelectorAll("input");
    const name = inputs[0].value.trim();
    const email = inputs[1].value.trim().toLowerCase();
    const password = inputs[2].value;
    const confirmPassword = inputs[3].value;

    if (password !== confirmPassword) {
        toast("كلمتا المرور غير متطابقتين.");
        inputs[3].focus();
        return;
    }

    const account = { name, email };

    try {
        localStorage.setItem(ACCOUNT_STORAGE_KEY, JSON.stringify(account));
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(account));
    } catch (error) {
        console.error("تعذر حفظ بيانات الحساب:", error);
        toast("تعذر حفظ الحساب في هذا المتصفح.");
        return;
    }

    form.reset();
    updateUserInformation();
    show("dashboard");
    toast("تم إنشاء الحساب التجريبي بنجاح.");
}

/**
 * تسجيل الدخول إلى الحساب التجريبي المحفوظ في المتصفح.
 * @param {SubmitEvent} event
 */
function login(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const inputs = form.querySelectorAll("input");
    const email = inputs[0].value.trim().toLowerCase();
    const account = getSavedAccount();

    if (!account || account.email !== email) {
        toast("لم يتم العثور على حساب بهذا البريد. أنشئ حساباً أولاً.");
        return;
    }

    try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(account));
    } catch (error) {
        console.error("تعذر بدء جلسة المستخدم:", error);
        toast("تعذر تسجيل الدخول في هذا المتصفح.");
        return;
    }

    form.reset();
    updateUserInformation();
    show("dashboard");
    toast(`أهلاً بك ${account.name}.`);
}

/**
 * محاكاة تسجيل الدخول بواسطة Google أو Apple.
 * الربط الحقيقي يتطلب إعداد OAuth وخادماً خلفياً.
 * @param {string} provider - اسم الخدمة.
 */
function demoSocialLogin(provider) {
    const account = {
        name: "مستخدم MindFit",
        email: `${provider.toLowerCase()}-demo@mindfit.local`
    };

    try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(account));
    } catch (error) {
        console.error("تعذر بدء الجلسة التجريبية:", error);
        toast("تعذر إكمال العملية.");
        return;
    }

    updateUserInformation();
    show("dashboard");
    toast(`هذه تجربة توضيحية لتسجيل الدخول عبر ${provider}.`);
}

/**
 * تحديد التبويب المختار في القائمة الجانبية.
 * محتوى الصفحات الإضافية غير موجود في ملف HTML الحالي،
 * لذلك نوضح للمستخدم أن القسم ما زال قيد التجهيز.
 * @param {string} tabName
 */
function openTab(tabName) {
    const tabNames = {
        profile: "حسابي",
        reports: "التقارير",
        goals: "الأهداف",
        settings: "الإعدادات"
    };

    const buttons = document.querySelectorAll(".side-nav .sidebtn");

    buttons.forEach((button) => {
        button.classList.remove("active");
    });

    const selectedButton = Array.from(buttons).find((button) => {
        return button.getAttribute("onclick") === `openTab('${tabName}')`;
    });

    if (selectedButton) {
        selectedButton.classList.add("active");
    }

    if (tabNames[tabName]) {
        toast(`قسم ${tabNames[tabName]} قيد التجهيز حالياً.`);
    }
}

/**
 * تسجيل الخروج والعودة إلى الصفحة الرئيسية.
 */
function logout() {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
    show("home");
    toast("تم تسجيل الخروج بنجاح.");
}

/* استعادة اسم المستخدم عند إعادة تحميل الصفحة داخل الجلسة نفسها. */
document.addEventListener("DOMContentLoaded", () => {
    updateUserInformation();
});
