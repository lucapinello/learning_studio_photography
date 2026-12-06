const repo = 'https://github.com/lucapinello/learning_studio_photography';

const authorLink = '<a href="https://www.linkedin.com/in/luca-pinello/" aria-label="Luca Pinello on LinkedIn">Luca Pinello</a>';

export function homeIntro(startLink, resume, lessonCount) {
  return `<section class="hero home-intro" aria-labelledby="home-title">
    <div class="home-title">
      <div class="eyebrow">Free portrait lighting workshop</div>
      <h1 id="home-title">Learn to<br><em>shape light.</em></h1>
      <p>Start with one light. Build a portrait in the virtual studio, then recreate it with your own camera and the gear you have.</p>
    </div>
    <figure class="cinematic-example">
      <a class="cinematic-frame" href="#lesson/cinematic-portrait" aria-label="Open Lesson 57, cinematic portrait with a cool edge">
        <img class="hero-portrait" width="1296" height="864" fetchpriority="high"
          src="./assets/home/cinematic-portrait.webp" alt="A woman turns toward a softbox on the left. A blue rim traces her cheek, neck and shoulder against a dark background.">
      </a>
      <figcaption><a href="#lesson/cinematic-portrait">Lesson 57 · Cinematic lighting →</a><span>Rendered in the Light lab</span></figcaption>
    </figure>
    <div class="home-start">
      <div class="actions">${startLink}<a class="button quiet" href="#lab">${resume?'Resume your experiment':'Explore the light lab'}</a></div>
      <div class="home-shortcuts"><a data-all-lessons href="#learn/library">Browse ${lessonCount} lessons ↓</a><a href="#lesson/window-light-portrait">No flash? Try window light</a></div>
      <div class="home-author">By ${authorLink} · <a href="#about/story">Why I built this workshop →</a></div>
      <div class="studio-warm" hidden><progress aria-label="Studio model download" max="1"></progress><span></span></div>
    </div>
  </section>`;
}

export function workshopStory() {
  return `<article class="workshop-story">
    <a class="story-back" href="#learn">← Back to the workshop</a>
    <div class="story-columns">
      <div class="story-title">
        <h1 id="story-heading" tabindex="-1">Why I built<br><em>this workshop.</em></h1>
      </div>
      <figure class="story-print">
        <img src="./assets/home/luca-pinello.jpeg" width="225" height="224" alt="Portrait of Luca Pinello">
        <figcaption>${authorLink}</figcaption>
      </figure>
      <div class="story-copy">
        <p class="story-lead">At a concert, I wait for the light to catch a musician’s face. In the studio, I get to decide where that light goes.</p>
        <p>I’m a self-taught photographer. Back in Italy, I worked part-time shooting concerts and other live events. I also love photographing landscapes and life on the street.</p>
        <p>Today I run the <a href="https://pinellolab.org/">Pinello Lab</a>, a computational biology lab at Mass General Brigham (MGB) and Harvard Medical School. I still make time to study photography. One of the things I love most about it is that I’m always learning.</p>
        <p>I wanted to learn studio lighting so I could control the light I’d spent years waiting for. In the studio, I can raise a softbox a few inches, take another frame and see exactly how the shadow under the nose moves.</p>
        <p>I built this workshop so I could try out those ideas before setting up a single flash. I’m sharing it for free in the hope that it helps you find your own way with light, even if you’re starting with <a href="#lesson/window-light-portrait">just a window</a>.</p>
        <div class="story-links">
          <a href="https://lucapinello.com/">Explore my photography portfolio →</a>
          <a href="https://www.facebook.com/lucapinelloph/">My photography on Facebook →</a>
        </div>
      </div>
      <div class="story-community">
        <section><h2>Help make it better</h2>
          <p>The workshop is hosted on <a href="${repo}">GitHub</a>. If a lesson leaves you puzzled, <a href="${repo}/issues">tell me where you got stuck</a>. Ideas, corrections and <a href="${repo}/pulls">pull requests</a> are welcome.</p>
        </section>
        <section><h2>Support the workshop</h2>
          <p>Sponsorship would help me test more equipment and add lessons while keeping the workshop free. I’d especially love to hear from the people who make the <a href="#equipment">gear featured here</a>.</p>
          <p class="sponsor-contact">Email me or <a href="https://www.linkedin.com/in/luca-pinello/">get in touch on LinkedIn</a>.
            <img src="./assets/home/contact.png" width="199" height="28" alt="Luca’s sponsorship email address, shown as an image">
          </p>
        </section>
      </div>
    </div>
  </article>`;
}
