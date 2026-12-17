export interface AudioSettings<Channel extends string> {
  volume: number
  muted: boolean
  audioLevels: Record<Channel, number>
}

export interface MixerRoutes<Channel extends string> {
  world: readonly Channel[]
  menu: readonly Channel[]
  headroom?: number
}

/** Keep category gains independent of menu fades so interface and crafting cues work in menus. */
export class AudioMixer<Channel extends string> {
  private readonly limiter: DynamicsCompressorNode
  private readonly master: GainNode
  private readonly world: GainNode
  private readonly worldChannels = new Map<Channel, GainNode>()
  private readonly menuChannels = new Map<Channel, GainNode>()

  constructor(private readonly context: AudioContext, settings: AudioSettings<Channel>,
    private readonly routes: MixerRoutes<Channel>) {
    const limiter = this.limiter = context.createDynamicsCompressor()
    limiter.threshold.value = -12
    limiter.ratio.value = 5
    limiter.attack.value = .004
    limiter.release.value = .22
    this.master = context.createGain()
    this.master.gain.value = this.volume(settings)
    this.master.connect(limiter).connect(context.destination)
    this.world = context.createGain()
    this.world.gain.value = 0
    this.world.connect(this.master)
    for (const id of routes.world) this.add(this.worldChannels, id, this.world, settings)
    for (const id of routes.menu) this.add(this.menuChannels, id, this.master, settings)
  }

  output(id: Channel, inWorld: boolean) {
    return (inWorld ? this.worldChannels : this.menuChannels).get(id)
  }

  configure(settings: AudioSettings<Channel>) {
    const now = this.context.currentTime
    this.master.gain.setTargetAtTime(this.volume(settings), now, .02)
    for (const routes of [this.worldChannels, this.menuChannels]) {
      for (const [id, channel] of routes) channel.gain.setTargetAtTime(settings.audioLevels[id], now, .02)
    }
  }

  playWorld(playing: boolean) { this.world.gain.setTargetAtTime(playing ? 1 : 0, this.context.currentTime, .06) }

  /** Disconnect owned nodes without closing the caller's context. */
  dispose() {
    for (const routes of [this.worldChannels, this.menuChannels]) {
      for (const node of routes.values()) node.disconnect()
      routes.clear()
    }
    this.world.disconnect()
    this.master.disconnect()
    this.limiter.disconnect()
  }

  private volume({ volume, muted }: AudioSettings<Channel>) { return muted ? 0 : volume * (this.routes.headroom ?? 1) }

  private add(routes: Map<Channel, GainNode>, id: Channel, parent: AudioNode, { audioLevels }: AudioSettings<Channel>) {
    const channel = this.context.createGain()
    channel.gain.value = audioLevels[id]
    channel.connect(parent)
    routes.set(id, channel)
  }
}
