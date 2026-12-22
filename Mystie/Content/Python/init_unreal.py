"""Unreal runs this by itself when the editor opens. The first time, it brings the models in and builds the level."""
import unreal
if not unreal.EditorAssetLibrary.does_asset_exist('/Game/Mystie/Maps/Town'):
    _h = None
    def _later(_dt):                       # wait until the editor is really up
        global _h
        if unreal.AssetRegistryHelpers.get_asset_registry().is_loading_assets():
            return
        unreal.unregister_slate_post_tick_callback(_h)
        import mystie_setup
        mystie_setup.main()
    _h = unreal.register_slate_post_tick_callback(_later)
