<script>
    // ---- Images ----
    import standRight from '#lib/assets/stand-right.png';
    import pointLeft from '#lib/assets/point-left.png';
    import think from "#lib/assets/think.webp";
    import oh from "#lib/assets/oh.webp";
    import angry from "#lib/assets/angry.webp";
    import noArms from "#lib/assets/no_arms.webp";
    import shrug from "#lib/assets/shrug.webp"
    import yay from "#lib/assets/yay.webp";
    
    const intro = 
    [ 
        { avatar: pointLeft, text: 
            `These are all of the events tracked in my Calendar, on Discord, Google Maps and Spotify. ` 
        }, 
        { avatar: standRight, text: 
            `Even though I have reduced my phone screen time to about an average of 1,5h a day, 
                my apps have recorded usage throughout most of each single day. 
                This makes it easy to pinpoint what I was doing.` 
        }, 
        { avatar: yay, text: 
            `There's way too much data about my life... So let’s find some patterns ^-^` 
        }, 
    ];

    const mediaDialogue = 
    [ 
        { avatar: think, text: 
            `When talking to people, I often get weird looks when mentioning that I don't really watch TV.
            I have to watch the screen to understand what's going on, so I can't do anything else while watching.` }, 
        { avatar: shrug, text: `I also can't interact with the movie. This is why watching TV often leaves me bored or unsatisfyed.
            Listening to music or playing games solve these issues.` },
        {avatar: pointLeft, text: `When playing games, I can interact with the media, so I am more engaged. 
            While listening to music, I can do something else.`},
        {avatar: standRight, text: `What you consume can say a lot about your character. So let's see what I was like in 2026. 
                Feel free to zoom in on the page and hover over circles to see more details. `}
    ];

    const mediaDialogueAfter = 
    [ 
        { avatar: oh, text: 
            `That's quite a lot of media I've consumed in just one year.` }, 
        { avatar: yay, text: `Considering how many people have worked on every single song and game I have played, 
            it's cool to see how many artists I have indirectly connected with.`},
        { avatar: think, text: `I'm quite suprised to see that I have spent more time gaming than listening to music — 
            as the second can be done while doing almost anything, for example working or commuting. ` },
        { avatar: standRight, text: `Gaming on the other hand is a hobby you have to take out time in your day for. 
            I guess I do enjoy actively interacting with the media I consume more than just passively absorbing it.`},
        {avatar: pointLeft, text: `On the other hand, I have consumed a much higher variety of music artists and genres. 
            It makes sense — you usually spend a lot more time playing a single game than listening to a single song.`},
        {avatar: standRight, text: `In my most played game in 2026, Cyberpunk 2077, I have over 100 hours of playtime. 
            Adding that you have to play games actively, while music can be a passive activity, seeing the difference makes sense. `},
        {avatar: think, text: `I still think it says something about me. 
            When it came to gaming, I spent way more time exploring every single aspect of a single game, 
            trying to get all achievements and secrets. `},
        {avatar: think, text: `For music, it's completely different, yet somehow a similar experience — I try to diversify who I listen to.
            This way I find many different facettes of one big genre.`},

    ];
    
    const discord = 
    [ 
        { avatar: standRight, text: 
            ` It seems like I mostly talk to people online in the evenings, so 6PM or later.
            Before that, the times are pretty evenly distributed.` 
        }, 
        { avatar: yay, text: ` I feel like when I am in voice chat in the mornings or
                early afternoon, I usually work on uni projects with friends. While in the evening, I play video games.
        `},
        { avatar: standRight, text: `What can be said tough is that after midnight, 
            I didn't spend any time in voice chat.
        `},
        { avatar: standRight, text: ` To me, that makes total sense: I prefer to have some time for myself, 
            especially in the evening, to cool down.
        `},
    ];

    const discordSteam = 
    [ 
        { avatar: pointLeft, text: 
            `I spent almost half the time that I was in voice chat playing multiplayer games.` 
        }, 
        { avatar: standRight, text: `Generally speaking, I usually game while talking to other people online, even if it's single player games`},
        { avatar: think, text: `About 20% of the time, I just talk to people. This is probably all of the time I work on uni projects.`},
        { avatar: yay, text: `It's quite interesting to see that I still spent time in voice chat, even when playing single player games.`}
    ];

    const maps = 
    [ 
        { avatar: standRight, text: 
            `This chart really underlines how lost I truly am, with most of my navigations leading home or to work.` 
        }, 
        { avatar: pointLeft, text: 
            `But here's the deal: I also use Maps to calculate when I'll arrive somewhere.` 
        }, 
        { avatar: shrug, text: 
            `I guess this is why I only 
                navigated to uni three times — I don't care as much if I'm late. Additionally, the 
                bus comes every four minutes and I also take the bike the uni.` 
        }, 
        { avatar: think, text: 
            `I only navigated to my parents 
                a few times. This is because my mother recently moved to spain, so I don't see her that often anymore.` 
        }, 
        { avatar: standRight, text: 
            `It's interesting to see that Google has probably noticed that too — though they don't know that my mother
                moved away so now I just look like a bad son. ` 
        },
        { avatar: think, text: 
            `Unless of course they have tracked her as well.` 
        },
    ];

    const calendar = 
    [ 
        { avatar: standRight, text: 
            `Seems I was more busy than my partner this year.` 
        }, 
        { avatar: think, text: `This might be due to the fact that I started a new degree where I found new friends.`},
        { avatar: shrug, text: `But I think the biggest factor is that I have lots of doctors appointments`},
        { avatar: angry, text: `So the bigger count in events doesn't mean I had more fun.`},
        { avatar: pointLeft, text: 
            `We did however spend a lot of time together — we went to almost half of the events together` 
        }, 
        { avatar: yay, text: 
            `My personal favorites: the three vacations we went on and our friends' wedding.` 
        }, 
    ];


    

    let { mode = 'missing' } = $props()
    let index = $state(0); 
    const dialogues = { media: mediaDialogue, 
        mediaAfter: mediaDialogueAfter, 
        discord, 
        discordSteam,
        maps,
        intro,
        calendar
     }
    let current = $derived(dialogues[mode]);


</script>

<div class="dialogue">
    {#if current}
        <div class="text-grid">
            <div class="speech-area">
                <div class="speech-bubble-left">
                    <p>
                    {current[index].text}
                    </p>
                    <div class="controls">
                        <button 
                        disabled={index === 0}
                        class:active={index === 0} onclick={() => (index = Math.max(0, index - 1))}>
                        Back
                        </button>
                        <button
                        disabled={index === current.length - 1}
                        onclick={() => (index = Math.min(current.length - 1, index + 1))}>
                        Next
                        </button>
                    </div>
                </div>
            </div>
            <div class="character-area">
                <img src={current[index].avatar} alt="Sketched person looking left">
            </div>
        </div>
    {/if}
</div> 



<style>
    p{
        font-size: 13px;
    }
    .controls{
        padding-top: 1rem;
    }
    .text-grid{
        display: grid;
        grid-template-columns: repeat(3,1fr);
        gap: 2rem;
        min-height: 20rem;
        align-items: center;
    }

    .speech-area {
        grid-column: span 2 / span 2;
    }

    .speech-bubble-left{
        position: relative;
        width: 100%;
        background-color: var(--bg-light);
        border: 2px solid #FFFFFF;;
        padding: 20px;
        border-radius: 10px;
    }

    .speech-bubble-left::before {
        content: "";
        position: absolute;
        top: 75%;      
        right: -28px;
        width: 28px;
        height: 28px;
        background-color: #FFFFFF;
        clip-path: polygon(0 0, 0 100%, 100% 100%);
    }

    .speech-bubble-left::after {
        content: "";
        position: absolute;
        top: 75%;
        right: -23px;
        width: 25px; 
        height: 25px; 
        background-color: var(--bg-light);
        clip-path: polygon(0 0, 0 100%, 100% 100%);
    }

    .speech-bubble-right{
        position: relative;
        width: 100%;
        background-color: var(--bg-light);
        border: 2px solid #FFFFFF;;
        padding: 20px;
        border-radius: 10px;
    }

    .speech-bubble-right::before {
        content: "";
        position: absolute;
        top: 75%;     
        left: -28px;
        width: 28px;
        height: 28px;
        background-color: #FFFFFF;
        clip-path: polygon(100% 0%, 100% 100%, 0% 100%);
    }

    .speech-bubble-right::after {
        content: "";
        position: absolute;
        top: 75%;
        left: -23px;
        width: 25px; 
        height: 25px; 
        background-color: var(--bg-light);
        clip-path: polygon(100% 0%, 100% 100%, 0% 100%);
    }

    .character-area {
        grid-column: span 1;
        align-self: end;
    }

    .character-area img{
        width: 100%;
        height: auto;
    }
</style>