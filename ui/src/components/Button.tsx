import styles from './Button.module.css'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode
}

export default function Button({ children, className, ...props }: ButtonProps) {
  return (
    <button className={className ? `${styles.button} ${className}` : styles.button} {...props}>
      {children}
    </button>
  )
}
