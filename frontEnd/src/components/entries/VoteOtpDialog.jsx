import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useVoteOtpRequest } from "@/hooks/useVote";
import { VOTE_LABELS } from "@/lib/format";

/**
 * Every recorded verdict needs a fresh phone code. Opening this dialog
 * requests one; the vote is only submitted once six digits are entered.
 */
export function VoteOtpDialog({ open, onOpenChange, entryId, choice, submitting, onConfirm }) {
  const [code, setCode] = useState("");
  const requestOtp = useVoteOtpRequest(entryId);

  useEffect(() => {
    if (!open) {
      setCode("");
      return;
    }
    requestOtp.mutate(undefined, {
      onError: (error) => toast.error(error?.message ?? "Could not send a code."),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, entryId]);

  const resend = () =>
    requestOtp.mutate(undefined, {
      onSuccess: () => toast.success("A new code is on its way."),
      onError: (error) => toast.error(error?.message ?? "Could not resend the code."),
    });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Confirm your vote</DialogTitle>
          <DialogDescription>
            We sent a 6-digit code to your verified phone number. Enter it to record
            {choice ? ` "${VOTE_LABELS[choice]}"` : " your verdict"} for this entry.
          </DialogDescription>
        </DialogHeader>

        <div className="flex justify-center py-2">
          <InputOTP maxLength={6} value={code} onChange={setCode} autoFocus>
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <InputOTPSlot key={index} index={index} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>

        <DialogFooter className="sm:justify-between">
          <button
            type="button"
            onClick={resend}
            disabled={requestOtp.isPending}
            className="inline-flex h-9 items-center rounded-md px-3 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
          >
            {requestOtp.isPending ? "Sending…" : "Resend code"}
          </button>
          <button
            type="button"
            disabled={code.length !== 6 || submitting}
            onClick={() => onConfirm(code)}
            className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
          >
            {submitting ? "Recording…" : "Record vote"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
