import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || '알 수 없는 오류가 발생했습니다.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('단청운담 ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F4EF] text-[#1B2230] p-6">
          <div className="max-w-md w-full rounded-lg border border-[#1B2230]/15 bg-[#FCFBF8] p-6 space-y-4 text-center shadow-sm">
            <h1 className="font-display text-xl font-bold text-[#1B2230]">
              화면을 불러오는 중 잠시 문제가 생겼습니다
            </h1>
            <p className="text-xs sm:text-sm text-[#505C70] leading-relaxed">
              네트워크 연결 또는 인증 상태를 확인한 뒤 다시 시도해 주세요.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-md bg-[#4B89C7] text-[#FCFBF8] text-sm font-semibold cursor-pointer hover:brightness-95"
            >
              새로고침하기
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
