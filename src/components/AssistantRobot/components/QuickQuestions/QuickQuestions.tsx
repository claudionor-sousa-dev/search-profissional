import type { QuickQuestion } from '../../../../interfaces/AssistantInterface'
import styles from './QuickQuestions.module.scss'

interface QuickQuestionsProps {
  questions: QuickQuestion[]
  onSelect: (question: QuickQuestion) => void
  disabled?: boolean
}

/** Perguntas frequentes em botões, para começar a conversa com um toque. */
export function QuickQuestions({ questions, onSelect, disabled = false }: QuickQuestionsProps) {
  return (
    <div className={styles.questions} role="group" aria-label="Perguntas sugeridas">
      {questions.map((question) => (
        <button
          key={question.id}
          type="button"
          className={styles.question}
          onClick={() => onSelect(question)}
          disabled={disabled}
        >
          {question.label}
        </button>
      ))}
    </div>
  )
}
