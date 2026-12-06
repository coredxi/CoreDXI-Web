import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { slugifyTitleBase, slugNeedsManualInput } from "@/lib/blog-slug";

/**
 * [홍보팀] 글 주소(slug) 입력칸 — 글이 `coredxi.com/blog/주소`로 공개됩니다.
 * - 새 글·임시저장 글: 영문 주소를 직접 입력할 수 있어요. 비워 두면 제목에서 자동으로 만듭니다.
 * - 한글 제목은 주소에 반영되지 않으니 꼭 영문 주소를 입력하세요(예: case-ax-strategy).
 * - 발행된 글: 주소를 바꾸면 기존 링크가 끊기므로 잠겨 있습니다. 변경이 필요하면 개발 요청하세요.
 */

type Props = {
  title: string;
  value: string;
  onChange: (value: string) => void;
  locked: boolean;
  error: string | null;
  taken: boolean;
  pending: boolean;
};

const INPUT_ID = "blog-slug";
const MESSAGE_ID = "blog-slug-message";

export function BlogEditorSlugField({
  title,
  value,
  onChange,
  locked,
  error,
  taken,
  pending,
}: Props) {
  const autoPreview = slugifyTitleBase(title) || "post-(무작위 주소)";
  const showHint = !locked && !value.trim() && slugNeedsManualInput(title);
  const problem = locked ? null : (error ?? (taken ? "이미 사용 중인 주소입니다." : null));

  let message: { text: string; className: string } | null = null;
  if (locked) {
    message = {
      text: "발행 후 주소를 바꾸면 기존 링크가 끊깁니다. 변경이 필요하면 개발 요청(리다이렉트 함께 추가)해 주세요.",
      className: "text-muted-foreground",
    };
  } else if (problem) {
    message = { text: problem, className: "text-destructive" };
  } else if (showHint) {
    message = {
      text: "한글 제목은 주소에 반영되지 않습니다. 영문 주소를 직접 입력하세요. 예: case-ax-strategy",
      className: "text-primary",
    };
  }

  return (
    <div className="shrink-0 space-y-1.5">
      <Label htmlFor={INPUT_ID}>주소(slug)</Label>
      <div className="flex items-center gap-1 rounded-xl border border-input bg-white pl-3 focus-within:ring-2 focus-within:ring-ring">
        <span className="shrink-0 text-sm text-muted-foreground" aria-hidden="true">
          coredxi.com/blog/
        </span>
        <Input
          id={INPUT_ID}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={locked ? undefined : autoPreview}
          readOnly={locked}
          disabled={pending && !locked}
          maxLength={80}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={problem ? true : undefined}
          aria-describedby={message ? MESSAGE_ID : undefined}
          className="border-0 pl-0 shadow-none focus-visible:ring-0 read-only:text-muted-foreground"
        />
      </div>
      {message && (
        <p id={MESSAGE_ID} className={`text-sm ${message.className}`} role={problem ? "alert" : undefined}>
          {message.text}
        </p>
      )}
    </div>
  );
}
