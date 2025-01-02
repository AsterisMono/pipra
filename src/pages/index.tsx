import { MediaControlBar } from '~pipra/components/mediaControlBar'

export default function IndexPage() {
  return (
    <div
      className="grid h-screen w-screen gap-2 p-2"
      style={{
        gridTemplateColumns: 'auto 1fr',
        gridTemplateRows: 'auto 1fr auto',
      }}
    >
      <div className="col-span-2 bg-white h-14">NavBar</div>
      <div className="bg-red-200">Sidebar</div>
      <div className="bg-orange-200">Main Content</div>
      <div className="col-span-2 h-20">
        <MediaControlBar />
      </div>
    </div>
  )
}
