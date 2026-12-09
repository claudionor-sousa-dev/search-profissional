import { useState } from 'react'
import { Icon } from '../Icon'
import { TextField } from '../TextField'
import styles from './PasswordField.module.scss'

type TextFieldProps = Parameters<typeof TextField>[0]

type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'trailing'>

/** Campo de senha com botão para mostrar/ocultar o conteúdo. */
export function PasswordField(props: PasswordFieldProps) {
  const [visible, setVisible] = useState(false)

  return (
    <TextField
      {...props}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          className={styles.toggle}
          onClick={() => setVisible((value) => !value)}
          aria-pressed={visible}
          aria-controls={props.id}
        >
          <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
          <span className="visually-hidden">{visible ? 'Ocultar senha' : 'Mostrar senha'}</span>
        </button>
      }
    />
  )
}
