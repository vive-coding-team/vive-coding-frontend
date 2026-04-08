# Project: vive-coding-frontend

## Overview

이 프로젝트는 React + Vite + TypeScript 기반의 프론트엔드 웹 애플리케이션이다.

## Goals

- 유지보수하기 쉬운 구조로 개발
- 재사용 가능한 컴포넌트 중심 설계
- 타입 안정성과 일관된 코드 스타일 유지
- 불필요한 복잡성보다 명확한 구현 우선

## Tech Stack

| 항목 | 기술 |
|------|------|
| Framework | React |
| Build Tool | Vite |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS |
| Client State | Zustand |
| Server State | TanStack Query (React Query) |
| Linting | ESLint |
| Formatting | Prettier |
| Testing | Vitest / React Testing Library |

## Project Structure

```text
src/
├── assets/              # 정적 리소스
├── components/
│   ├── ui/              # 공통 UI 컴포넌트
│   └── features/        # 기능별 컴포넌트
├── hooks/               # 커스텀 훅
├── lib/                 # 유틸리티, helper, 공통 함수
├── pages/               # 페이지 단위 컴포넌트
├── router/              # 라우팅 설정
├── services/            # API 요청 함수 / 비즈니스 로직
├── store/               # Zustand store
├── types/               # TypeScript 타입
├── constants/           # 상수 관리
├── styles/              # 글로벌 스타일
├── App.tsx
├── main.tsx
└── vite-env.d.ts

Folder Rules
- pages/ — 라우트 단위 화면 컴포넌트
- router/ — React Router 설정 및 경로 관리
- components/ui/ — 도메인에 종속되지 않는 공통 UI 컴포넌트
- components/features/ — 특정 기능에 종속되는 컴포넌트
- hooks/ — 재사용 가능한 로직 분리
- lib/ — 범용 유틸 함수, formatter, helper
- services/ — API 호출 및 서버 통신 로직
- store/ — 전역 클라이언트 상태 관리
- types/ — 공통 타입 정의
- constants/ — 매직넘버, 하드코딩 문자열 분리

Architecture Rules
- 페이지는 가능한 한 얇게 유지하고, 로직은 hooks/, services/, store/로 분리한다.
- UI 컴포넌트와 비즈니스 로직을 섞지 않는다.
- 공통화 가능한 UI는 components/ui로 분리한다.
- 기능별 로직은 feature 단위로 응집도 있게 관리한다.
- 단순한 구현을 우선하고, 필요할 때만 추상화한다.

Naming Conventions
| 대상    | 규칙                         | 예시                     |
| ----- | -------------------------- | ---------------------- |
| 컴포넌트  | PascalCase                 | `Button.tsx`           |
| 훅     | camelCase + `use` prefix   | `useAuth.ts`           |
| 유틸    | camelCase                  | `formatDate.ts`        |
| 타입    | PascalCase                 | `User`, `LoginRequest` |
| 상수    | UPPER_SNAKE_CASE           | `API_BASE_URL`         |
| store | camelCase + `Store` suffix | `authStore.ts`         |

Naming Notes
- 타입 이름에 I prefix 사용 금지 (IUser → User)
- 이벤트 핸들러는 handle prefix 사용 (handleClick, handleSubmit)
- boolean 변수는 is, has, can, should prefix 사용 (isLoading, hasError)

Code Style Rules
- 컴포넌트는 함수형으로 작성한다.
- Props는 interface를 우선 사용한다.
- 커스텀 훅은 반드시 use 접두사를 사용한다.
- 상태 관리는 최소화한다.
- any 사용 금지 — 꼭 필요하면 unknown을 먼저 검토한다.
- 한 파일에 하나의 주요 컴포넌트만 작성한다.
- 파일이 너무 길어지면 컴포넌트 / 훅 / 유틸로 분리한다.
- 불필요한 주석보다 읽기 쉬운 코드를 우선한다.
- 하드코딩된 문자열 / URL은 상수로 분리한다.

Import Rules
- 상대경로(../../../) 남용 금지
- 가능하면 @/ 경로 별칭을 우선 사용한다
- import 순서: 외부 라이브러리 → 내부 모듈 → 스타일
- 사용하지 않는 import는 남기지 않는다

Component Rules
- 프레젠테이션용 UI와 로직 컴포넌트를 가능한 한 분리한다
- props drilling이 깊어지면 구조를 다시 검토한다
- 반복되는 UI 패턴은 공통 컴포넌트로 분리한다
- 컴포넌트 내부에 과도한 비즈니스 로직을 넣지 않는다
- 접근성(aria-label, button type, alt 등)을 기본적으로 고려한다

State Management Rules
| 상태 유형          | 도구             |
| -------------- | -------------- |
| 서버 상태 (캐싱/동기화) | TanStack Query |
| 클라이언트 전역 상태    | Zustand        |
| 단순 UI 상태       | useState       |
- 전역 상태로 올리기 전에 지역 상태로 해결 가능한지 먼저 검토한다
- TanStack Query와 Zustand의 역할을 혼동하지 않는다

API Rules
- API 호출은 services/ 또는 lib/api.ts에서 관리한다
- 컴포넌트 내부에서 직접 fetch를 남발하지 않는다
- API 응답 타입은 반드시 정의한다
- 에러 처리를 포함한 요청 함수를 작성한다
- Mock 데이터가 필요하면 실제 API 구조와 최대한 비슷하게 맞춘다

TypeScript Rules
- strict mode를 유지한다
- Props는 interface를 우선 사용한다
- 유니온/조합 타입은 type을 사용할 수 있다
- 반환 타입이 필요한 함수는 명시적으로 작성하는 것을 권장한다
- null / undefined 가능성을 항상 고려한다
- 타입 단언(as)은 최소한으로 사용한다

Styling Rules
- Tailwind CSS를 우선 사용한다
- 반복되는 스타일 조합은 공통 컴포넌트 또는 유틸 함수로 분리한다
- 모바일 우선 반응형으로 작성한다
- 지나치게 긴 className은 분리 또는 정리한다
- 인라인 스타일은 특별한 경우에만 사용한다

UI/UX Rules
- 로딩 상태, 에러 상태, 빈 데이터 상태를 반드시 고려한다
- 버튼, 입력창, 모달 등 기본 상호작용은 일관성 있게 구현한다
- 성공/실패 피드백을 가능한 한 명확히 제공한다
- 스켈레톤, disabled 상태, validation 메시지를 적절히 사용한다

Form Rules
- 입력값 검증은 클라이언트와 서버 기준을 함께 고려한다
- 폼 에러 메시지는 사용자가 이해하기 쉽게 작성한다
- 제출 중 상태를 표시하고 중복 제출을 방지한다

Routing Rules
- React Router 기반으로 라우팅을 구성한다
- 라우트 경로는 router/에서 관리한다
- 페이지 컴포넌트는 화면 단위 책임만 가진다
- 인증/권한 로직은 라우터 설정 또는 별도 가드 컴포넌트로 분리한다

Commit Message Convention
- feat: 새로운 기능 추가
- fix: 버그 수정
- refactor: 기능 변경 없는 구조 개선
- style: 포맷팅, UI 스타일 수정
- docs: 문서 수정
- test: 테스트 추가/수정
- chore: 설정, 빌드, 패키지, 초기 세팅

Testing Rules
- 핵심 비즈니스 로직은 테스트 가능하게 분리한다
- 테스트는 구현 세부사항보다 사용자 동작 중심으로 작성한다
- Mock 데이터는 실제 응답 형태와 유사하게 유지한다

Performance Rules
- 불필요한 리렌더링을 줄이도록 설계한다
- useMemo, useCallback은 정말 필요한 경우에만 사용한다
- 큰 리스트는 렌더링 비용을 고려한다
- 코드 스플리팅과 lazy loading이 필요한지 검토한다

Commands
- install: npm install
- dev: npm run dev
- build: npm run build
- lint: npm run lint
- test: npm run test

Working Rules for Claude
- 작업을 시작하기 전에 먼저 짧은 계획을 제시한다
- 여러 파일을 수정할 경우, 왜 수정하는지 요약한다
- 큰 구조 변경 전에는 사용자 확인을 받는다
- 새 라이브러리를 추가하면 이유를 설명한다
- 작업 후에는 변경 파일 요약, 실행한 명령어, 다음 추천 작업을 알려준다
- 가능하면 conventional commits 기준으로 커밋 메시지를 제안한다

Avoid
- any 남용
- 과도한 props drilling
- 컴포넌트 내부의 복잡한 비즈니스 로직
- 하드코딩된 문자열, URL, 상수값 남발
- 사용하지 않는 import, 변수, 주석 방치
- 역할이 불분명한 전역 상태 남용