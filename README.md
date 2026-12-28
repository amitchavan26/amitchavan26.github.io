# Amit Sunil Chavan — Java Backend Developer

My developer portfolio highlights how I approach backend problems in Java and Spring Boot. I’m studying Information Technology at Smt. Kashibai Navale College of Engineering, Pune (SPPU), graduating in 2027.

[GitHub](https://github.com/amitchavan26) · [LinkedIn](https://www.linkedin.com/in/amit-chavan-360638361/) · [Email](mailto:amitsunilchavan@gmail.com)

[Explore the live portfolio](https://amitchavan26.dev/)

## Follow the flight

Scroll from the Sun through five planets. The ship follows the scroll position, with each destination’s content just below the flight scene. The route links, adjacent planets and left or right arrow keys jump to a destination. Reduced motion or the pause button switches the scene in discrete steps.

Select a project to expand its case study below the cards. All projects or Escape takes you back to the cards.

[Earth · Projects](https://amitchavan26.dev/#projects) · [Mars · Experience](https://amitchavan26.dev/#experience) · [Jupiter · Skills](https://amitchavan26.dev/#skills) · [Saturn · About and education](https://amitchavan26.dev/#about) · [Neptune · Contact](https://amitchavan26.dev/#contact)

Follow the animated dispatch route, replay a sample payment confirmation or adjust water supply against demand. These examples run entirely in the browser. They do not submit orders or contact payment services.

## Featured projects

| Project | Engineering focus |
| --- | --- |
| [Tomato Live Dispatch](https://github.com/amitchavan26/tomato-live-dispatch) | Looking up nearby riders in Redis and checking capacity under PostgreSQL locks before making an offer. [Live demo](https://tomato-live-amit26.eastasia.cloudapp.azure.com/ui/) |
| [FoodieFlow](https://github.com/amitchavan26/foodieflow-saas) | Handling repeated Razorpay notifications and protecting order state in a Spring Boot modular monolith. |
| [JalKrishi AI](https://github.com/amitchavan26/jalkrishi-ai) | Computing a crop water budget independently of an optional ML prediction. I built the REST backend, integrated React and FastAPI, configured Docker and wrote tests with embedded MongoDB for our four-person team. |

## How the site works

The site uses HTML, CSS and vanilla JavaScript. No build step or package installation is needed.

- `index.html` contains the portfolio content and the animated SVG dispatch diagram.
- `styles.css` defines both themes, responsive layouts and keyboard focus styles.
- `script.js` draws textured planets on Canvas and synchronizes the ship and planetary positions with the document scroll offset. It also handles the saved theme, mobile navigation, animation controls, architecture diagrams and document list.
- `assets/docs/` holds optional public PDFs. The empty placeholder keeps this folder in Git.

The animation starts paused when the visitor prefers reduced motion. Each case study has a keyboard-accessible disclosure for its engineering decision.

The case studies have direct links at [Tomato Live](https://amitchavan26.dev/#tomato), [FoodieFlow](https://amitchavan26.dev/#foodie) and [JalKrishi](https://amitchavan26.dev/#jal). Old HTML links redirect to the equivalent section of the single page.

## Run locally

From the repository root on Windows, run the following command with Python installed.

```powershell
py -m http.server 8000
```

On macOS or Linux, use `python3 -m http.server 8000`. Open [localhost:8000](http://localhost:8000/). Use HTTP when testing PDFs because the site checks file contents with fetch.

## Publish on GitHub Pages

Keep index.html, styles.css, script.js and the legacy HTML redirects in the repository root on the `main` branch. In **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/ (root)**, then save. For the repository `amitchavan26/amitchavan26.github.io`, the `CNAME` file keeps the custom domain `amitchavan26.dev` configured.

## Add a résumé or supporting document

Only commit PDFs intended for public viewing. Remove sensitive information before uploading. Hiding a link does not make a committed file private.

1. Place the PDF in `assets/docs/` using the exact lowercase name below.
2. In the `documents` array in `script.js`, set the matching entry’s `file` to its relative path, for example `'assets/docs/resume.pdf'`.
3. For cards, enter the actual title, issuer and issue date shown on the document. A résumé only needs its file path. To add another card, add one object with the same fields and use the group `Internships` or `Certifications`.
4. Commit the PDF and configuration together. After deployment, check the résumé download and each card’s **View** link on desktop and mobile.

| Group | Reserved filenames |
| --- | --- |
| Resume | `resume.pdf` |
| Internships | `codec-offer-letter.pdf`, `codec-completion.pdf`, `acmegrade-offer-letter.pdf`, `acmegrade-completion.pdf` |
| Certifications | `java-certificate.pdf`, `flutter-certificate.pdf` |

The site hides empty entries, incomplete cards and files that fail the PDF header check. The Documents section stays hidden until at least one card is ready. The résumé button is independent.
