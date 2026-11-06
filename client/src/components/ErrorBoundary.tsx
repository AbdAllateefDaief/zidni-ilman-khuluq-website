import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { failed: boolean };

/** يمنع الشاشة البيضاء عند خطأ غير متوقع أو تعذّر تحميل جزء من الموقع بعد تحديثه. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section className="section container">
        <div className="state-card glass-card" role="alert">
          <h1 className="state-card__title">حدث خطأ غير متوقع</h1>
          <p>أعد تحميل الصفحة، وإن تكرّر الأمر فحاول لاحقًا.</p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            إعادة تحميل الصفحة
          </button>
        </div>
      </section>
    );
  }
}
