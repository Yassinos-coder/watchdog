# Email

Watchdog sends email through **your own** SMTP server, or through your own [Resend](https://resend.com) account over HTTPS. The same settings send two-step verification codes.

## Add your SMTP settings

Open **Integrations**, then **Email delivery**, choose **SMTP server** and fill in:

| Field | Example | Notes |
| --- | --- | --- |
| Host | `smtp.example.com` | Your provider's SMTP server |
| Port | `587` | Use 587 with STARTTLS, or 465 with TLS |
| Secure | off for 587, on for 465 | "Secure" means TLS from the start |
| Username / password | | Leave the password empty to keep the saved one |
| From | `Watchdog <alerts@example.com>` | Must be allowed by your provider |

Select **Save**, then **Send test email** to confirm it works.

Settings saved here override the `SMTP_*` environment variables. Choose **Use environment settings** to go back to them.

## Send with Resend

Use this where outbound SMTP is blocked, for example on Railway below the Pro plan.

1. In Resend, verify your sending domain and create an API key with sending access.
2. In Watchdog, open **Integrations**, then **Email delivery**, and choose **Resend API**.
3. Enter the key and a From address on the verified domain, **Save**, then **Send test email**.

The same can be set with `RESEND_API_KEY` and `SMTP_FROM`. Resend receives the content of the messages it sends.

## Add an email channel

1. Open **Integrations** and choose **Add channel → Email**.
2. Enter up to 10 recipient addresses.
3. Select **Send test** and check the inbox.

## Provider notes

- **Gmail or Google Workspace**: use `smtp.gmail.com`, port 587, and an [app password](https://support.google.com/accounts/answer/185833). Your normal password will not work.
- **Amazon SES, Mailgun, Postmark, Resend**: create SMTP credentials in the provider's dashboard and use those.

## Troubleshooting

- **Could not send email: Invalid login**: wrong username or password, or the provider needs an app password.
- **Connection timeout**: your host blocks outbound SMTP. Try port 587, or [send with Resend](#send-with-resend).
- **Server logs**: search for `mail.send.failed`. The line carries the error code, the SMTP response and a hint.
- **Mail lands in spam**: use a From address on a domain with SPF and DKIM set up for your provider.
