import { notFound } from "next/navigation";
import { Avatar } from "@/components/Avatar";
import { ProductIcon, slugFromTutorialUrl } from "@/components/blueprints/ProductIcon";
import { FollowButton } from "@/components/profile/FollowButton";
import { requireUser } from "@/lib/auth/currentUser";
import { levelForTotalXp } from "@/lib/loot/engine";
import { prisma } from "@/lib/prisma";

export default async function ProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const currentUser = await requireUser();

  const profileUser = await prisma.user.findUnique({
    where: { username },
    include: {
      posts: { include: { craftedItem: { include: { blueprint: true } } }, orderBy: { createdAt: "desc" } },
      _count: { select: { followerList: true, followingList: true } },
    },
  });

  if (!profileUser) notFound();

  const isOwnProfile = profileUser.id === currentUser.id;
  const existingFollow = isOwnProfile
    ? null
    : await prisma.follow.findUnique({
        where: { followerId_followingId: { followerId: currentUser.id, followingId: profileUser.id } },
      });

  const progress = levelForTotalXp(profileUser.xp);

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex flex-wrap items-center gap-4 rounded-sm border border-flux bg-flux/30 p-5">
        <Avatar seed={profileUser.avatarSeed} displayName={profileUser.displayName} size={64} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-xl font-bold text-silkscreen">{profileUser.displayName}</h1>
            <span className="rounded-sm bg-gold px-1.5 py-0.5 font-mono text-[10px] font-semibold text-pcb">
              SEV {progress.level}
            </span>
          </div>
          <p className="text-sm text-silkscreen/50">@{profileUser.username}</p>
          {profileUser.bio && <p className="mt-2 text-sm text-silkscreen/70">{profileUser.bio}</p>}
          <div className="mt-3 flex gap-4 text-xs text-silkscreen/60">
            <span>
              <strong className="text-silkscreen">{profileUser._count.followerList}</strong> takipçi
            </span>
            <span>
              <strong className="text-silkscreen">{profileUser._count.followingList}</strong> takip
            </span>
            <span>
              <strong className="text-silkscreen">{profileUser.posts.length}</strong> gönderi
            </span>
          </div>
        </div>
        {!isOwnProfile && (
          <FollowButton targetUserId={profileUser.id} initialFollowing={Boolean(existingFollow)} />
        )}
      </div>

      <h2 className="mb-3 mt-6 font-display text-sm font-semibold uppercase tracking-wide text-silkscreen/80">
        Üretilen Ürünler
      </h2>
      {profileUser.posts.length === 0 ? (
        <p className="text-sm text-silkscreen/40">Henüz bir şey üretilmedi.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {profileUser.posts.map((post) => (
            <div key={post.id} className="rounded-sm border border-flux bg-flux/20 p-3">
              <div className="flex items-center justify-center rounded-sm border border-flux/60 bg-pcb/60 py-2">
                <ProductIcon
                  slug={slugFromTutorialUrl(post.craftedItem.blueprint.tutorialUrl)}
                  className="h-12 w-auto text-silkscreen/70"
                />
              </div>
              <p className="mt-2 font-display text-sm text-silkscreen">{post.craftedItem.blueprint.name}</p>
              <p className="mt-1 text-xs text-silkscreen/60">{post.caption}</p>
              <p className="mt-2 font-mono text-[10px] text-silkscreen/30">
                {new Date(post.createdAt).toLocaleDateString("tr-TR")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
