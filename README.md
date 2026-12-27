# NEON CASINO ROYALE

Офлайн-симулятор казино на виртуальных фишках для Android (WebView). Реальных денег и платежей нет.

## Где код

- Исходники и сборка: ветка [`security/privacy-safeguards-20261115`](../../tree/security/privacy-safeguards-20261115) — актуальная линия v1.8.0 со всеми QA-исправлениями, сборкой Android APK и privacy-проверками (стандартный Android-проект: Gradle, `app/`, `web`-ассеты). Более ранняя ветка [`qa/android-apk-build`](../../tree/qa/android-apk-build) оставлена для истории.
- `main` содержит только эту страницу-указатель.

## Сборка

```bash
git switch security/privacy-safeguards-20261115
gradle assembleDebug
```

APK появится в `app/build/outputs/apk/debug/`. Нужны JDK и Android SDK; готовый APK в репозитории не хранится.

## Что внутри

44 мини-игры, два независимых кошелька, защита от повторной выдачи ставки после падения WebView, CSP, отсутствие разрешения `INTERNET`.
