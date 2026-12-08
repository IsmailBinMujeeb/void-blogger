const Stats = () => {
  return (
    <div className="bg-secondary px-6 py-20 text-center">
      <h2 className="font-medium text-4xl tracking-tight md:text-4xl">
        Why should you choose{" "}
        <span className="inline-block rounded-md bg-primary px-0.5 py-0.5 text-primary-foreground leading-[1.1] tracking-tight sm:rounded-lg sm:px-3.5">
          Void?
        </span>
      </h2>
      <p className="mt-4 text-muted-foreground text-xl md:text-2xl">
        Because after switching to Void...
      </p>

      <div className="mx-auto max-w-(--breakpoint-lg) mt-16 grid justify-center gap-x-12 gap-y-16 sm:mt-24 sm:grid-cols-2 lg:grid-cols-3">
        <div className="max-w-3xs">
          <span className="font-medium text-5xl">96%</span>
          <p className="mt-6 text-lg">
            of writers say they have a better writing experience
          </p>
        </div>
        <div className="max-w-3xs">
          <span className="font-medium text-5xl">95%</span>
          <p className="mt-6 text-lg">
            of readers say they gather more information, more easily
          </p>
        </div>
        <div className="max-w-3xs">
          <span className="font-medium text-5xl">87%</span>
          <p className="mt-6 text-lg">
            of beginners say they reveal deeper insights from articles
          </p>
        </div>
      </div>
    </div>
  );
};

export default Stats;
