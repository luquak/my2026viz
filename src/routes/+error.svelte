<script>
    import noArms from "#lib/assets/no_arms.webp";
</script>

<svelte:head>
    <title>404 - Page not found</title>
</svelte:head>

<main>
    <div class="not-found">
        <img src={noArms} alt="" />
        <h1>404 - PAGE NOT FOUND</h1>
        <p>...just like my arms</p>
    </div>
</main>

<style>
    main {
        min-height: 100vh;
        min-height: 100svh;
        display: grid;
        place-items: center;
        padding: 32px 20px;
    }

    .not-found {
        width: fit-content;
        display: grid;
        justify-items: center;
        gap: 16px;
        text-align: center;
    }

    img {
        display: block;
        width: min(70vw, 24rem);
        max-height: 70vh;
        object-fit: contain;
    }

    h1 {
        margin: 0;
        font-family: var(--font-special);
        font-size: clamp(1.4rem, 4vw, 2.5rem);
    }

    @media (max-width: 700px) {
        img {
            width: min(75vw, 20rem);
        }
    }
</style>
