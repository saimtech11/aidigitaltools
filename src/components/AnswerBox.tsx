import { inline } from '@/lib/inline';

type AnswerBoxProps = {
  answer: string;
};

export default function AnswerBox({ answer }: AnswerBoxProps) {
  return (
    <div className="answer">
      <p className="one-line-answer" id="answer">
        <span className="answer__label">Quick answer</span>
        <span dangerouslySetInnerHTML={{ __html: inline(answer) }} />
      </p>
    </div>
  );
}
