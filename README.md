# BUS Online

진주시 버스의 실시간 위치와 노선 정보를 보여주는 Expo 앱입니다.

## GitHub Pages 배포

`Static_Web` 브랜치에 push하면 GitHub Actions가 웹 빌드를 생성하고 Pages에 배포합니다. 저장소 설정에서 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 지정하세요. 배포 주소는 `https://kimentry.github.io/BUS-Online/`입니다.

Actions 빌드에 필요한 저장소 비밀값을 **Settings → Secrets and variables → Actions**에서 설정하세요.

- `EXPO_PUBLIC_JINJU_BUS_SERVICE_KEY`
- `EXPO_PUBLIC_KAKAO_REST_API_KEY`

두 값은 정적 웹 앱의 브라우저 코드에 포함되므로 비밀로 유지되지 않습니다. 각 API 제공자의 콘솔에서 사용량 한도와 도메인 제한을 설정한 키를 사용하세요.

로컬 빌드는 `npm ci` 후 `npm run build:web`로 실행하며 결과물은 `dist/`에 생성됩니다. 이 프로젝트의 Pages 경로(`/BUS-Online/`)는 `app.json`의 `experiments.baseUrl`에 설정되어 있습니다.
