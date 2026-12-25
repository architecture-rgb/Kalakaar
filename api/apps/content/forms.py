"""Confirmation forms for audited notification recovery (N4.3)."""

from django import forms

from .models import VerificationOutcome


class NotificationRecoveryForm(forms.Form):
    """Shared confirmation form for requeue / supersede / mark_accepted.

    Field-level requirements that depend on the selected rows
    (ambiguity, root-cause codes) are enforced by the admin view,
    which knows the selection; the service layer re-validates
    authoritatively inside the transaction.
    """

    operator_reason = forms.CharField(
        label="Operator reason",
        widget=forms.Textarea(attrs={"rows": 3}),
        max_length=2000,
    )
    verification_outcome = forms.ChoiceField(
        label="Verification outcome",
        required=False,
        choices=[("", "— not applicable / not verified —")]
        + list(VerificationOutcome.choices),
        help_text=(
            "Required when any selected notification has ambiguous "
            "attempt history. 'accepted' routes to mark_accepted; "
            "'inconclusive' blocks recovery."
        ),
    )
    verification_evidence = forms.CharField(
        label="Verification evidence reference",
        required=False,
        max_length=200,
        help_text=(
            "Required when verification is performed — e.g. Resend "
            "dashboard URL, ticket number, or email ID."
        ),
    )
    root_cause_fixed = forms.BooleanField(
        label="I confirm the root cause is fixed",
        required=False,
        help_text=(
            "Required when any selected notification failed with a "
            "provider validation (provider_4xx) or configuration "
            "(config_error) error."
        ),
    )
    provider_email_id = forms.CharField(
        label="Provider email ID (optional)",
        required=False,
        max_length=64,
        help_text=(
            "mark_accepted only — the Resend email ID confirming API "
            "acceptance. API acceptance is not inbox delivery."
        ),
    )
    acknowledge_beyond_retry_ceiling = forms.BooleanField(
        label="Acknowledge attempt beyond automatic retry ceiling",
        required=False,
        help_text=(
            "WARNING: required when a selected notification exhausted "
            "the automatic retry limits (max_attempts or max_age). "
            "Confirming authorizes ONE additional provider attempt "
            "beyond that ceiling; the attempt history is preserved "
            "and this acknowledgement is written to the audit trail."
        ),
    )
