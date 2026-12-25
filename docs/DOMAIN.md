# Your own web address

**Recommendation:** buy **quackthecode.com** at [Porkbun](https://porkbun.com/products/domains) for one year. The game stays on GitHub Pages, which is free.

**Price:** $11.81 for the first year, and $11.81 is also the renewal price today (seen 25 December 2026; prices can rise). That is about ₹1,120 at ₹95 to the dollar, and up to about ₹1,370 if your bank adds its fee and 18% GST. Beware of shops with a cheap first year: look for the *renewal* price. Namecheap asked $12.08 for the first year and $19.98 after it.

**No money now?** The [GitHub Student Developer Pack](https://education.github.com/pack) offers verified students a free name at Name.com (.dev or .app, for example), but no .com. Check there how long it is free and what it costs after.

**Good to know:** the name looked free, but only the checkout can tell. Another free browser game, a duck puzzle on itch.io, is also called "Quack the Code", so people may mix them up. If that worries you, look at quackrithms.com.

## Steps

1. Tell the lead that you want to start. Players' progress belongs to the old address, so the lead first puts up a page where they can fetch it.
2. At Porkbun, search for quackthecode.com. Stop if it is taken or costs much more than $12. Buy one year and no extras. You need a card that works abroad, or PayPal. UPI is not accepted.
3. Turn on two-step login and automatic renewal there, and put the renewal date in your calendar. If the name runs out, someone else can take it.
4. On GitHub, click your picture > **Settings** > **Pages** > **Add a domain** and type `quackthecode.com`. GitHub shows a TXT record: a name and a value.
5. At Porkbun, open the domain's **DNS** page. If there are parking records or any with a `*`, delete them. Add the TXT record and keep it for good. Back on GitHub, click **Verify**. This can take up to a day.
6. Wait for the lead's go. Then open the game's repository > **Settings** > **Pages** > **Custom domain**, type `www.quackthecode.com` and click **Save**.
7. At Porkbun, add these five records:

   | Type | Host | Answer |
   |---|---|---|
   | A | (empty) | 185.199.108.153 |
   | A | (empty) | 185.199.109.153 |
   | A | (empty) | 185.199.110.153 |
   | A | (empty) | 185.199.111.153 |
   | CNAME | www | dpr23.github.io |

8. Within a day, tick **Enforce HTTPS** on the page from step 6. If you can't tick it yet, wait.
9. Open quackthecode.com on your phone. It should jump to www.quackthecode.com and show the game.

## Tell the lead

"The address is https://www.quackthecode.com/ and Enforce HTTPS is on." Say too if you chose another name. Never send your password or card number. The lead then changes the address in all the files.
