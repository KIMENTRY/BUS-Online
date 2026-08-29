개발용(서버 의존) APK 빌드
npx expo run:android
&or&
cd android
.\gradlew assembleDebug

배포용(독립 실행) APK 빌드
cd android
.\gradlew assembleRelease

APK 설치
adb install android\app\build\outputs\apk\release\app-release.apk

APK 덮어쓰기 설치
adb install -r android\app\build\outputs\apk\release\app-release.apk

기기 2대 이상 시 설치
adb devices    로 확인 후
adb -s [기기 IP] install -r android\app\build\outputs\apk\release\app-release.apk

연결 기기 초기화/adb 종료
adb disconnect
adb kill-server
adb start-server
adb devices

adb -s 192.168.200.121:39349 install -r android\app\build\outputs\apk\release\app-release.apk
adb -s 192.168.200.121:39349 install android\app\build\outputs\apk\release\app-release.apk