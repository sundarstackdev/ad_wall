import { promises as dns } from "dns";

/** Throwaway inbox providers. Sign-ups from these are refused so every account has a real, lasting email address. */
const DISPOSABLE = new Set(`
mailinator.com guerrillamail.com guerrillamail.net guerrillamail.org guerrillamail.biz guerrillamail.de grr.la sharklasers.com
guerrillamailblock.com pokemail.net spam4.me 10minutemail.com 10minutemail.net 10minutemail.co.uk 10minemail.com 20minutemail.com
tempmail.com temp-mail.org temp-mail.io tempmail.net tempmail.dev tempmailo.com tempmailaddress.com tempr.email tempinbox.com
throwawaymail.com throwam.com trashmail.com trashmail.net trashmail.de trashmail.io trash-mail.com yopmail.com yopmail.net yopmail.fr
cool.fr.nf jetable.org nospam.ze.tc nomail.xl.cx mega.zik.dj speed.1s.fr courriel.fr.nf moncourrier.fr.nf monemail.fr.nf monmail.fr.nf
getnada.com nada.email nada.ltd dispostable.com maildrop.cc mailnesia.com mailcatch.com mailforspam.com mailnull.com mailsac.com
mohmal.com mytemp.email mytrashmail.com fakeinbox.com fakemail.net fakemailgenerator.com emailondeck.com emailfake.com email-fake.com
33mail.com anonbox.net anonymbox.com binkmail.com bobmail.info boun.cr burnermail.io byom.de clrmail.com crazymailing.com
deadaddress.com despam.it devnullmail.com discard.email discardmail.com discardmail.de disposableemailaddresses.com disposable-email.ml
dropmail.me dayrep.com einrot.com fleckens.hu gustr.com harakirimail.com hulapla.de incognitomail.org inboxalias.com inboxbear.com
instant-mail.de jourrapide.com kasmail.com keemail.me klassmaster.com koszmail.pl kurzepost.de lroid.com luxusmail.org mail-temporaire.fr
mail.tm mailbox92.biz mailcatch.com maileater.com mailexpire.com mailfreeonline.com mailimate.com mailin8r.com mailinator.net mailinator2.com
mailismagic.com mailmoat.com mailnator.com mailscrap.com mailseal.de mailshell.com mailsiphon.com mailtemp.info mailtothis.com mailtrash.net
mailzilla.com meltmail.com messagebeamer.de mintemail.com moakt.com mt2014.com mt2015.com mvrht.net my10minutemail.com mymail-in.net
nobugmail.com nowmymail.com objectmail.com obobbo.com oneoffemail.com onewaymail.com opayq.com owlpic.com pjjkp.com plexolan.de
politikerclub.de pookmail.com privacy.net proxymail.eu putthisinyourspamdatabase.com quickinbox.com rcpt.at recode.me recursor.net
regbypass.com rejectmail.com rmqkr.net rppkn.com rtrtr.com s0ny.net safe-mail.net safersignup.de safetymail.info sandelf.de
selfdestructingmail.com sendspamhere.com sharedmailbox.org shieldedmail.com shiftmail.com shitmail.me shortmail.net sibmail.com
skeefmail.com slaskpost.se slopsbox.com smashmail.de smellfear.com snakemail.com sneakemail.com sofort-mail.de sogetthis.com
spamavert.com spambob.com spambog.com spambog.de spambog.ru spambox.us spamcero.com spamcorptastic.com spamcowboy.com spamday.com
spamex.com spamfree24.com spamfree24.de spamfree24.eu spamgourmet.com spamherelots.com spamhereplease.com spamhole.com spamify.com
spaminator.de spamkill.info spaml.com spaml.de spammotel.com spamobox.com spamoff.de spamslicer.com spamspot.com spamstack.net
spamthis.co.uk spamthisplease.com spamtrail.com spamtroll.net supergreatmail.com supermailer.jp suremail.info teleworm.com teleworm.us
temp-mail.com tempail.com tempe-mail.com tempemail.biz tempemail.co.za tempemail.com tempemail.net tempmail.eu tempmail.it tempmail2.com
tempmaildemo.com tempmailer.com tempmailer.de tempomail.fr temporaryemail.net temporaryemail.us temporaryforwarding.com temporaryinbox.com
temporarymailaddress.com thankyou2010.com thisisnotmyrealemail.com throwawayemailaddress.com tilien.com tmailinator.com toiea.com
tradermail.info trash2009.com trashdevil.com trashemail.de trashymail.com trashymail.net trbvm.com turual.com twinmail.de tyldd.com
uggsrock.com upliftnow.com uplipht.com venompen.com veryrealemail.com viditag.com viewcastmedia.com webm4il.info wegwerfadresse.de
wegwerfemail.de wegwerfmail.de wegwerfmail.net wegwerfmail.org wh4f.org whatiaas.com whatpaas.com whyspam.me willhackforfood.biz
willselfdestruct.com winemaven.info wronghead.com wuzup.net wuzupmail.net www.mailinator.com xagloo.com xemaps.com xents.com xmaily.com
xoxy.net yapped.net yeah.net yep.it yogamaven.com yuurok.com zehnminutenmail.de zippymail.info zoaxe.com zoemail.org
emltmp.com tmpmail.org tmpmail.net tmpeml.com tmail.ws tmails.net mail.gw inboxkitten.com mailpoof.com mail7.io mailto.plus fexpost.com
fexbox.org fexbox.ru rover.info chitthi.in vpn.tg 1secmail.com 1secmail.net 1secmail.org kzccv.com qiott.com wuuvo.com icznn.com ezztt.com
vjuum.com laafd.com txcct.com dcctb.com esiix.com wwjmp.com bheps.com vddaz.com cetnob.com kisoq.com guerrillamail.info
emailtemporanea.com emailtemporanea.net tempinbox.co.uk tempinbox.xyz luckymail.org nwytg.net linshiyouxiang.net
`.split(/\s+/).filter(Boolean));

export function emailDomain(email: string) {
  return email.trim().toLowerCase().split("@").pop() || "";
}

export function isDisposableEmail(email: string) {
  const domain = emailDomain(email);
  // also catches subdomains of a blocked provider (x.mailinator.com)
  return [...DISPOSABLE].some((blocked) => domain === blocked || domain.endsWith(`.${blocked}`));
}

/**
 * Checks that the address can receive mail: the domain must exist and accept email (MX, or a plain A record as a fallback).
 * Only a clear "this domain does not exist" answer blocks the sign-up; a slow or failing DNS lookup lets the person through.
 */
export async function domainAcceptsMail(email: string) {
  const domain = emailDomain(email);
  if (!domain.includes(".")) return false;
  const lookup = async () => {
    try {
      const records = await dns.resolveMx(domain);
      if (records.length) return true;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "ENODATA" && code !== "ENOTFOUND") return true;
    }
    try {
      const addresses = await dns.resolve4(domain);
      return addresses.length > 0;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      return code !== "ENODATA" && code !== "ENOTFOUND";
    }
  };
  return Promise.race([lookup(), new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 2500))]);
}

/** Returns a message to show under the email field, or null when the address is acceptable. */
export async function emailProblem(email: string): Promise<string | null> {
  if (isDisposableEmail(email)) return "Temporary email addresses are not allowed. Please use your Gmail, Yahoo, Outlook or work email.";
  if (!(await domainAcceptsMail(email))) return "This email domain cannot receive mail. Please check the spelling or use another email.";
  return null;
}
