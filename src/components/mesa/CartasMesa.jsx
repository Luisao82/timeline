import usePartidaStore from "../../store/partida";
import Card from "./Card";

const CartasMesa = () => {
	const { mesa, jugarCarta } = usePartidaStore(state => ({
		mesa: state.mesa,
		jugarCarta: state.jugarCarta,
	}));

	// index es el hueco: -1 antes de la primera carta, y k despues de mesa[k]
	const handleClickPosition = (index) => {
		jugarCarta(index);
	}

	return (
		<div >
			<div className="flex place-content-center pb-4 ">
				<p className="font-lilita text-amber-400 text-4xl">BOARD CARDS</p>
			</div>
			<div className="flex flex-col border-4 mx-10 px-10 py-5 rounded-lg border-white">
				<div className="flex flex-auto  overflow-x-auto ">
					{
						mesa?.map((carta, index) => (
							<div key={index} className='flex'>
								{index === 0 && <div onClick={() => { handleClickPosition(index - 1) }} className="transition-all border-dashed border-2 border-gray-400 delay-350 hover:transition-all delay-250 w-5 h-full rounded-2xl cursor-pointer hover:w-32 hover:rounded-lg hover:p-2"></div>}
								<Card {...carta} showDescription anio />
								<div onClick={() => { handleClickPosition(index) }} className="transition-all border-dashed border-2 border-gray-400 delay-350 hover:transition-all delay-350 w-5 h-full rounded-2xl hover:w-32 hover:rounded-lg hover:p-2 cursor-pointer"></div>
							</div>
						))
					}
				</div>
			</div>
		</div>

	)
}

export default CartasMesa
