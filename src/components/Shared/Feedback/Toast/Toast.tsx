import Svg from "../../Svg";
import s from "./Toast.module.css";

interface ToastProps {
  innerText: string;
  onExit: () => void;
}

export function Toast({ innerText, onExit }: ToastProps) {
  return (
    <div className={s.toastContainer}>
      <p>{innerText}</p>
      <button type="button" onClick={onExit} className={s.closeToastButton}>
        <Svg name="x-mark" />
      </button>
    </div>
  );
}
