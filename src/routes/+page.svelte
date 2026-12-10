<script>
    import { onMount } from "svelte";
    import * as d3 from "d3";
    import { loadEvents } from "#lib/load.js";
    import { chooseBucket } from "#lib/aggregate.js";
    import Scatterplot from "#lib/components/Scatterplot.svelte";
    import Bubblechart from "#lib/components/Bubblechart.svelte";
    import HeatmapDiscord from "#lib/components/HeatmapDiscord.svelte";
    import HeatmapSteam from "#lib/components/HeatmapSteam.svelte";
    import SankeyDiagram from "#lib/components/SankeyDiagram.svelte";
    import DialogueBox from "#lib/components/DialogueBox.svelte";
    import VoiceDonut from "#lib/components/VoiceDonut.svelte";
    import CalendarDonut from "#lib/components/CalendarDonut.svelte";

    // ---- YOUR DATA ----
    // 1. Copy your export into the folder static/data
    // 2. Write its name here. Several files: ["data/part1.json", "data/part2.json"]
    let file = "data/timeline_final.csv";
    // 3. The field that holds the time, and a text field to group and filter by (or null)
    let timeField = "Standard_Timestamp";
    let labelField = "artist_name";

    // Every event looks like this: { date: Date, label: "…", record: { …the original entry… } }
    // $state.raw works like $state, but is faster for big lists that we replace as a whole.
    let events = $state.raw([]);
    let error = $state("");

    onMount(async () => {
        try {
            events = await loadEvents(file, timeField, labelField);
        } catch (e) {
            error = e.message;
        }
    });

    $inspect(events);

    let bucket = $derived(chooseBucket(events));

    // The field names of your data, for the table at the bottom
    let fields = $derived(events.length ? Object.keys(events[0].record) : []);
</script>

<svelte:head>
    <title>My data, over time</title>
</svelte:head>

<main>
    <p class="mobile-notice">This page is only available on desktop.</p>

    <header>
        <p class="kicker">Life journal 2026</p>
        <h1>How my digital Life Shaped Reality</h1>
        <p class="lede">Discord calls, music sessions, events & more — my devices track so much of my personal life. I'm taking this data to look back on this eventful year.</p>
    </header>

    {#if error}
        <p class="error">{error}</p>
    {/if}

    <!-- <p>Number of events: {events.length} <span class="muted">from {file}</span></p> -->

    {#if events.length}

        <section>
            <h2>Every bit of data collected</h2>
            <p>
                Over the span of the last few months a lot of data on my personal life has been collected. This chart shows all of the collected data from 
                January to October.
            </p>

            <div class="chart-with-margin">
                <Scatterplot {events} />

                <div class="margin-dialogue">
                    <DialogueBox mode="intro" />
                </div>
            </div>
        </section>

        <section>
            <h2>You are what you consume</h2>
            <p>
                I don't really watch TV. I can't do anything else while watching but also can't interact with the movie. 
                This is why it often leaves me bored or unsatisfyed.
                Listening to music or playing games solve these issues. 
                When playing games, I can interact with the media, so I am more engaged. 
                While listening to music, I can do something else. <br>
                <br>
                What you consume can say a lot about your character.
                So let's see what I was like in 2026. 
                Feel free to zoom in on the page and hover over circles to see more details.
            </p>
            
            <div class="chart-with-margin">
                <Bubblechart />

                <div class="margin-dialogue">
                    <DialogueBox mode="mediaAfter" />
                </div>
            </div>
        </section>
        <section>
            <h2>THE WORLD WIDE WEB CONNECTS US</h2>
            <p>I still remember going online as a kid, 
                browsing sites like Club Penguin and talking to others online. 
                I guess not much has changed. 
                Nowadays, instead of dressing up colorful little flightless birds and talking to some stranger online, 
                I just talk to my friends via Discord. 
                Sometimes while playing games, other times to study or just coexist.</p>

            <div class="chart-with-margin">
                <HeatmapDiscord {events} />

                <div class="margin-dialogue">
                    <DialogueBox mode="discord" />
                </div>
            </div>
            <p>
                So let's see what I did while I was in a voice call:
            </p>

            <div class="chart-with-margin">
                <VoiceDonut />

                <div class="margin-dialogue">
                    <DialogueBox mode="discordSteam" />
                </div>
            </div>
            
        </section>
        <section>
            <h2>The places I went</h2>
             <p>
                I am a mess when it comes to orientiation. You could drop me off somewhere in the middle of the city 
                and if I've never been there, I would probably not find my way home. This is why I depend on Google Maps a lot.
                This is where I navigated to this past year:
            </p>

            <div class="chart-with-margin">
                <SankeyDiagram {events} />

                <div class="margin-dialogue">
                    <DialogueBox mode="maps" />
                </div>
            </div>
            
    
        </section>
        <section>
            <h2>Happy together</h2>
            <p>
                I share my calendar with my partner. To avoid confusion, we've introduced Tags to make sure we know 
                which events belong to whom. This is how the entries were distributed: 
            </p>
            <div class="chart-with-margin">
                <CalendarDonut {events} />

                <div class="margin-dialogue">
                    <DialogueBox mode="calendar" />
                </div>
            </div>
            
        </section>
        <section>
            <h2>Final thoughts</h2>
            <p>
                It's a bit creepy to see how much can be said about my life by looking at some of the data collected of me,
                knowing that big corps just know all that. Especially considering that I haven't looked at all of the data I've collected.
                There is so much more: search requests, watch histories, gym check-ins, amazon cart histories,... 
                We should all double check our privacy settings for apps we use. <br>
                <br>
                On the data itself though: 2026 was a really busy year. Compressing all of it into one page makes it look so much shorter than it actually was.
                I feel like this year made me a completely different person. From writing my first exams in my new bachelors degree, to going 
                to my graduation of my previous bachelors degree. Plus seeing my friends get married and visiting multiple cities of the world.
                I won't forget this year.
            </p>
        </section>
    {/if}

    
</main>

<style>
    main {
        max-width:45rem;
        margin: 0 auto;
        padding-block: 32px 64px;
        padding-left: max(20px, env(safe-area-inset-left, 0px));
        padding-right: max(20px, env(safe-area-inset-right, 0px));
        display: grid;
        grid-template-columns: minmax(0, 1fr); /* lets the charts shrink on small screens */
        gap: 32px;
    }
    header {
        display: grid;
        gap: 6px;
    }
    .kicker {
        margin: 0;
        font-size: 0.8rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted);
    }
    h1 {
        margin: 0;
        font-size: clamp(2rem, 5vw, 3rem);
    }
    .lede {
        margin: 0;
        font-size: 1.1rem;
        color: var(--muted);
        max-width: 60ch;
    }
    main > p {
        margin: 0;
    }
    section {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 12px;
    }
    h2 {
        margin: 0;
        font-size: 1.3rem;
    }
    .error {
        color: #a3271f;
        background: #fdecea;
        padding: 10px 14px;
        border-radius: 6px;
    }

    .character-area {
        grid-column: span 1;
    }

    .character-area img{
        width: 100%;
        height: auto;
    }

    .chart-with-margin {
        position: relative;
    }

    .margin-dialogue {
        position: absolute;
        left: calc(100% + 1.5rem);
        bottom: 0;
        transform: translateY(-10%);
        width: 22rem;
    }

    .mobile-notice {
        display: none;
    }

    @media (min-width: 1100px) {
        main {
            margin-left: max(20px, calc((100vw - 68.5rem) / 2));
            margin-right: 0;
        }
    }

    @media (max-width: 700px) {
        main {
            min-height: 100vh;
            min-height: 100svh;
            align-content: center;
        }

        main > :not(.mobile-notice) {
            display: none;
        }

        .mobile-notice {
            display: block;
            justify-self: center;
            max-width: 30rem;
            text-align: center;
        }
    }
</style>
