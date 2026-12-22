function CustomerCart({ card, isLoading = false }) {

  // Safety check
  if (!card) {
    return null;
  }

  const Icon = card.icon;

  return (
    <div
      className="
        bg-white
        hover:scale-x-104
        transition-all
        w-full
        rounded-2xl
        border
        border-gray-200
        shadow-lg
        p-6
        flex
        items-center
        gap-5
      "
    >

      {/* Icon */}

      <div
        className={`
          w-14
          h-14
          rounded-full
          flex
          items-center
          justify-center
          ${card.color}
        `}
      >

        {Icon && (
          <Icon
            color="white"
            size={28}
          />
        )}

      </div>


      {/* Content */}

      <div className="flex-1">

        <h1 className="text-gray-600 font-medium">
          {card.title}
        </h1>

        <p className="text-2xl font-bold text-blue-800" aria-busy={isLoading}>
          {isLoading ? (
            <>
              <span
                aria-hidden="true"
                className={`block h-7 animate-pulse rounded bg-gray-200 ${
                  card.id === 4 ? "w-28" : "w-14"
                }`}
              />
              <span className="sr-only">Loading statistic</span>
            </>
          ) : (
            card.value
          )}
        </p>

      </div>

    </div>
  );
}

export default CustomerCart;