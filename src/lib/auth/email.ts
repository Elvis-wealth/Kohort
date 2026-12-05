export interface SignInCodeEmail {
  subject: string;
  text: string;
  html: string;
}

export function signInCodeEmail(code: string): SignInCodeEmail {
  return {
    subject: "Your Kohorts sign-in code",
    text: [
      "Hi,",
      "",
      "Here's your Kohorts sign-in code:",
      "",
      code,
      "",
      "It expires in 5 minutes. If you didn't request this, you can ignore this email.",
      "",
      "— Kohorts",
    ].join("\n"),
    html: `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#000000;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;">
      <tr>
        <td align="center" style="padding:40px 16px;">
          <table role="presentation" width="100%" style="max-width:480px;">
            <tr>
              <td style="font-size:22px;font-weight:bold;color:#000000;">Kohorts</td>
            </tr>
            <tr>
              <td style="padding-top:24px;font-size:16px;line-height:1.5;color:#000000;">
                Here's your sign-in code:
              </td>
            </tr>
            <tr>
              <td align="center" style="padding-top:24px;">
                <span style="display:inline-block;padding:16px 36px;font-size:32px;font-weight:bold;letter-spacing:10px;color:#000000;border:1px solid #000000;border-radius:8px;">${code}</span>
              </td>
            </tr>
            <tr>
              <td style="padding-top:28px;font-size:14px;line-height:1.5;color:#595959;">
                This code expires in 5 minutes.
              </td>
            </tr>
            <tr>
              <td style="padding-top:8px;font-size:14px;line-height:1.5;color:#595959;">
                If you didn't request a code, you can ignore this email.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`,
  };
}
